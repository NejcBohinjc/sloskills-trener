/* Modul B – Windows Server 2025. PowerShell: parametri v poljubnem vrstnem redu, velikost črk ni pomembna. */
(function(){
const P=h=>'['+h+'] PS C:\\>';
window.TRACKS=window.TRACKS||[];
window.TRACKS.push({id:'win',name:'Windows Server',mode:'ps',labs:[

{id:'w-base',title:'Osnovna nastavitev strežnika',dev:['DC01 10.1.40.10','DC02 .11','ROOTCA .12','SUBCA .13','CRLCA .14'],
theory:['Najprej ime, statični IP, DNS in časovni pas – šele nato vloge.','DC naj ima za primarni DNS sebe, za sekundarnega drugi DC. Ostali strežniki oba DC-ja.','sconfig je hiter meni za vse to, PowerShell je hitrejši za ponavljanje.'],
ref:`Rename-Computer -NewName DC01 -Restart
Get-NetAdapter
New-NetIPAddress -InterfaceAlias Ethernet0 -IPAddress 10.1.40.10 -PrefixLength 24 -DefaultGateway 10.1.40.1
Set-DnsClientServerAddress -InterfaceAlias Ethernet0 -ServerAddresses 10.1.40.10,10.1.40.11
Set-TimeZone -Id "Central Europe Standard Time"
Set-NetFirewallRule -DisplayGroup "File and Printer Sharing" -Enabled True
Limit-EventLog -LogName Security -MaximumSize 4GB`,
verify:['Get-NetIPConfiguration','Get-TimeZone','hostname'],
steps:[
[P('DC01'),'Prikaži mrežne vmesnike.','Get-NetAdapter'],
[P('DC01'),'Preimenuj strežnik v DC01 in ga ponovno zaženi.','Rename-Computer -NewName DC01 -Restart'],
[P('DC01'),'Nastavi statični IP 10.1.40.10/24 in prehod 10.1.40.1 na vmesniku Ethernet0.','New-NetIPAddress -InterfaceAlias Ethernet0 -IPAddress 10.1.40.10 -PrefixLength 24 -DefaultGateway 10.1.40.1'],
[P('DC01'),'Nastavi DNS strežnika: najprej 10.1.40.10, nato 10.1.40.11.','Set-DnsClientServerAddress -InterfaceAlias Ethernet0 -ServerAddresses 10.1.40.10,10.1.40.11'],
[P('DC01'),'Nastavi časovni pas UTC+1 (Central Europe Standard Time).',['Set-TimeZone -Id "Central Europe Standard Time"','tzutil /s "Central Europe Standard Time"']],
[P('DC01'),'Nastavi velikost dnevnika Security na 4 GB.',['Limit-EventLog -LogName Security -MaximumSize 4GB','wevtutil sl Security /ms:4294967296']],
[P('DC01'),'Prikaži celotno IP konfiguracijo.',['Get-NetIPConfiguration','ipconfig /all']]
]},

{id:'w-adds',title:'AD DS: gozd in drugi DC',dev:['DC01','DC02'],
theory:['Install-WindowsFeature namesti vlogo, Install-ADDSForest ustvari gozd (vpraša za DSRM geslo).','DC02: najprej v domeno ali neposredno Install-ADDSDomainController z -Credential.','Vedno -InstallDns, da je DNS AD-integriran in se replicira.','Primer domene: skills.local / SKILLS (prava bo v nalogi).'],
ref:`Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName skills.local -DomainNetbiosName SKILLS -InstallDns
# DC02
Add-Computer -DomainName skills.local -Restart
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSDomainController -DomainName skills.local -InstallDns -Credential (Get-Credential)
Enable-ADOptionalFeature -Identity "Recycle Bin Feature" -Scope ForestOrConfigurationSet -Target skills.local`,
verify:['Get-ADDomain','Get-ADDomainController -Filter *','netdom query fsmo','repadmin /replsummary'],
steps:[
[P('DC01'),'Namesti vlogo AD DS z orodji za upravljanje.','Install-WindowsFeature AD-Domain-Services -IncludeManagementTools'],
[P('DC01'),'Ustvari nov gozd skills.local, NetBIOS SKILLS, z DNS.','Install-ADDSForest -DomainName skills.local -DomainNetbiosName SKILLS -InstallDns'],
[P('DC02'),'Pridruži DC02 domeni skills.local in ponovno zaženi.','Add-Computer -DomainName skills.local -Restart'],
[P('DC02'),'Na DC02 namesti AD DS vlogo.','Install-WindowsFeature AD-Domain-Services -IncludeManagementTools'],
[P('DC02'),'Povišaj DC02 v dodatni domenski krmilnik z DNS (prijava z Get-Credential).','Install-ADDSDomainController -DomainName skills.local -InstallDns -Credential (Get-Credential)'],
[P('DC01'),'Omogoči AD koš (Recycle Bin).','Enable-ADOptionalFeature -Identity "Recycle Bin Feature" -Scope ForestOrConfigurationSet -Target skills.local'],
[P('DC01'),'Prikaži vse domenske krmilnike.','Get-ADDomainController -Filter *'],
[P('DC01'),'Prikaži, kdo ima FSMO vloge.','netdom query fsmo'],
[P('DC01'),'Prikaži povzetek replikacije.','repadmin /replsummary']
]},

{id:'w-objects',title:'AD struktura: OU, uporabniki, skupine',dev:['DC01'],
theory:['Glavni OU (npr. SKILLS) z podrejenimi: Administrators, Computers, Groups, Servers (Windows, Linux, PKI), Service accounts, Users.','Uporabniško ime ime.priimek, -ChangePasswordAtLogon $true.','redircmp/redirusr preusmeri nove računalnike/uporabnike v tvoj OU.','Premik objekta: Move-ADObject ali Get-ADComputer | Move-ADObject.'],
ref:`New-ADOrganizationalUnit -Name SKILLS -Path "DC=skills,DC=local"
"Administrators","Computers","Groups","Servers","Service accounts","Users" | ForEach-Object { New-ADOrganizationalUnit -Name $_ -Path "OU=SKILLS,DC=skills,DC=local" }
New-ADOrganizationalUnit -Name Windows -Path "OU=Servers,OU=SKILLS,DC=skills,DC=local"
New-ADUser -Name "Janez Novak" -SamAccountName janez.novak -UserPrincipalName janez.novak@skills.local -Path "OU=Users,OU=SKILLS,DC=skills,DC=local" -AccountPassword (Read-Host -AsSecureString) -ChangePasswordAtLogon $true -Enabled $true
New-ADGroup -Name "PKI - Web servers" -GroupScope Global -Path "OU=Groups,OU=SKILLS,DC=skills,DC=local"
Add-ADGroupMember -Identity "Domain Admins" -Members adm.jnovak
Get-ADComputer SUBCA | Move-ADObject -TargetPath "OU=PKI,OU=Servers,OU=SKILLS,DC=skills,DC=local"
redircmp "OU=Computers,OU=SKILLS,DC=skills,DC=local"
Set-ADAccountPassword -Identity Administrator -Reset -NewPassword (Read-Host -AsSecureString)`,
verify:['Get-ADOrganizationalUnit -Filter * | ft Name,DistinguishedName','Get-ADUser -Filter * -SearchBase "OU=Users,OU=SKILLS,DC=skills,DC=local"'],
steps:[
[P('DC01'),'Ustvari glavni OU SKILLS v korenu domene.','New-ADOrganizationalUnit -Name SKILLS -Path "DC=skills,DC=local"'],
[P('DC01'),'Pod SKILLS ustvari OU Servers.','New-ADOrganizationalUnit -Name Servers -Path "OU=SKILLS,DC=skills,DC=local"'],
[P('DC01'),'Pod Servers ustvari OU Linux.','New-ADOrganizationalUnit -Name Linux -Path "OU=Servers,OU=SKILLS,DC=skills,DC=local"'],
[P('DC01'),'Ustvari uporabnika "Janez Novak" (janez.novak) v OU Users, geslo prebereš z Read-Host, sprememba ob prvi prijavi, omogočen.','New-ADUser -Name "Janez Novak" -SamAccountName janez.novak -Path "OU=Users,OU=SKILLS,DC=skills,DC=local" -AccountPassword (Read-Host -AsSecureString) -ChangePasswordAtLogon $true -Enabled $true','Parametre lahko pišeš v poljubnem vrstnem redu.'],
[P('DC01'),'Ustvari globalno skupino "PKI - Web servers" v OU Groups.','New-ADGroup -Name "PKI - Web servers" -GroupScope Global -Path "OU=Groups,OU=SKILLS,DC=skills,DC=local"'],
[P('DC01'),'Dodaj adm.jnovak v skupino Domain Admins.','Add-ADGroupMember -Identity "Domain Admins" -Members adm.jnovak'],
[P('DC01'),'Ponastavi geslo vgrajenega Administrator računa.','Set-ADAccountPassword -Identity Administrator -Reset -NewPassword (Read-Host -AsSecureString)'],
[P('DC01'),'Nastavi, da se novi računalniki privzeto ustvarijo v OU Computers pod SKILLS.','redircmp "OU=Computers,OU=SKILLS,DC=skills,DC=local"'],
[P('DC01'),'Prikaži vse uporabnike v domeni.','Get-ADUser -Filter *']
]},

{id:'w-dns',title:'DNS: cone, zapisi, aging',dev:['DC01','DC02'],
theory:['Reverse cone: -NetworkId 10.1.40.0/24, AD-integrirane z -ReplicationScope Forest (ali Domain).','Varne dinamične posodobitve: -DynamicUpdate Secure.','Aging/scavenging: NoRefresh + Refresh = skupni čas (npr. 7 + 7 = 14 dni). Scavenging vklopi tudi na strežniku.','CNAME pki → crlca za CRL/AIA.'],
ref:`Add-DnsServerPrimaryZone -NetworkId 10.1.40.0/24 -ReplicationScope Forest -DynamicUpdate Secure
Set-DnsServerPrimaryZone -Name skills.local -DynamicUpdate Secure
Set-DnsServerZoneAging -Name skills.local -Aging $true -NoRefreshInterval 7.00:00:00 -RefreshInterval 7.00:00:00
Set-DnsServerScavenging -ScavengingState $true -ScavengingInterval 7.00:00:00 -ApplyOnAllZones
Add-DnsServerResourceRecordA -ZoneName skills.local -Name www -IPv4Address 10.1.40.20 -CreatePtr
Add-DnsServerResourceRecordCName -ZoneName skills.local -Name pki -HostNameAlias crlca.skills.local
Add-DnsServerForwarder -IPAddress 8.8.8.8`,
verify:['Get-DnsServerZone','Resolve-DnsName pki.skills.local','nslookup dc01.skills.local','ipconfig /registerdns'],
steps:[
[P('DC01'),'Ustvari AD-integrirano reverse cono za 10.1.40.0/24, replikacija na ves gozd, samo varne posodobitve.','Add-DnsServerPrimaryZone -NetworkId 10.1.40.0/24 -ReplicationScope Forest -DynamicUpdate Secure'],
[P('DC01'),'Na coni skills.local nastavi samo varne dinamične posodobitve.','Set-DnsServerPrimaryZone -Name skills.local -DynamicUpdate Secure'],
[P('DC01'),'Vklopi aging na coni skills.local (7 + 7 dni).','Set-DnsServerZoneAging -Name skills.local -Aging $true -NoRefreshInterval 7.00:00:00 -RefreshInterval 7.00:00:00'],
[P('DC01'),'Vklopi scavenging na strežniku za vse cone, interval 7 dni.','Set-DnsServerScavenging -ScavengingState $true -ScavengingInterval 7.00:00:00 -ApplyOnAllZones'],
[P('DC01'),'Dodaj A zapis www → 10.1.40.20 skupaj s PTR.','Add-DnsServerResourceRecordA -ZoneName skills.local -Name www -IPv4Address 10.1.40.20 -CreatePtr'],
[P('DC01'),'Dodaj CNAME pki, ki kaže na crlca.skills.local.','Add-DnsServerResourceRecordCName -ZoneName skills.local -Name pki -HostNameAlias crlca.skills.local'],
[P('DC01'),'Dodaj DNS posredovalnik (forwarder) 8.8.8.8.','Add-DnsServerForwarder -IPAddress 8.8.8.8'],
[P('DC01'),'Preveri razreševanje pki.skills.local.',['Resolve-DnsName pki.skills.local','nslookup pki.skills.local']]
]},

{id:'w-dhcp',title:'DHCP + dinamični DNS',dev:['DC01','DC02','PAW-TIER0 (odjemalec)'],
theory:['DHCP strežnik mora biti avtoriziran v AD (Add-DhcpServerInDC).','DNS posodobitve: DynamicUpdates Always + brisanje zapisov ob poteku najema.','Za varne cone naj DHCP posodablja z namenskim računom (Set-DhcpServerDnsCredential), ne z računom DC-ja.','Redundanca: DHCP failover med DC01 in DC02 (load balance 50/50).'],
ref:`Install-WindowsFeature DHCP -IncludeManagementTools
Add-DhcpServerSecurityGroup
Add-DhcpServerInDC -DnsName dc01.skills.local -IPAddress 10.1.40.10
Add-DhcpServerv4Scope -Name Odjemalci -StartRange 10.1.40.100 -EndRange 10.1.40.200 -SubnetMask 255.255.255.0 -LeaseDuration 14.00:00:00
Set-DhcpServerv4OptionValue -ScopeId 10.1.40.0 -Router 10.1.40.1 -DnsServer 10.1.40.10,10.1.40.11 -DnsDomain skills.local
Set-DhcpServerv4DnsSetting -DynamicUpdates Always -DeleteDnsRROnLeaseExpiry $true -UpdateDnsRRForOlderClients $true
Set-DhcpServerDnsCredential -Credential (Get-Credential)
Add-DhcpServerv4Failover -Name DC01-DC02 -PartnerServer dc02.skills.local -ScopeId 10.1.40.0 -LoadBalancePercent 50 -SharedSecret Skills@2027
Restart-Service DHCPServer`,
verify:['Get-DhcpServerv4Scope','Get-DhcpServerv4Lease -ScopeId 10.1.40.0','Get-DhcpServerInDC','ipconfig /renew (na odjemalcu)'],
steps:[
[P('DC01'),'Namesti vlogo DHCP z orodji.','Install-WindowsFeature DHCP -IncludeManagementTools'],
[P('DC01'),'Ustvari lokalni varnostni skupini DHCP.','Add-DhcpServerSecurityGroup'],
[P('DC01'),'Avtoriziraj strežnik dc01.skills.local (10.1.40.10) v AD.','Add-DhcpServerInDC -DnsName dc01.skills.local -IPAddress 10.1.40.10'],
[P('DC01'),'Ustvari DHCP območje Odjemalci: 10.1.40.100–10.1.40.200 /24, najem 14 dni.','Add-DhcpServerv4Scope -Name Odjemalci -StartRange 10.1.40.100 -EndRange 10.1.40.200 -SubnetMask 255.255.255.0 -LeaseDuration 14.00:00:00'],
[P('DC01'),'Nastavi opcije za 10.1.40.0: prehod .1, DNS .10 in .11, domena skills.local.','Set-DhcpServerv4OptionValue -ScopeId 10.1.40.0 -Router 10.1.40.1 -DnsServer 10.1.40.10,10.1.40.11 -DnsDomain skills.local'],
[P('DC01'),'Nastavi, da DHCP vedno posodablja DNS in ob poteku najema izbriše zapise.','Set-DhcpServerv4DnsSetting -DynamicUpdates Always -DeleteDnsRROnLeaseExpiry $true'],
[P('DC01'),'Nastavi namenski račun, s katerim DHCP posodablja DNS.','Set-DhcpServerDnsCredential -Credential (Get-Credential)'],
[P('DC01'),'Ustvari failover DC01-DC02 s partnerjem dc02.skills.local za 10.1.40.0, 50 %, skrivnost Skills@2027.','Add-DhcpServerv4Failover -Name DC01-DC02 -PartnerServer dc02.skills.local -ScopeId 10.1.40.0 -LoadBalancePercent 50 -SharedSecret Skills@2027'],
[P('PAW-TIER0'),'Na PAW-TIER0 obnovi DHCP najem.','ipconfig /renew'],
[P('DC01'),'Prikaži najeme v območju 10.1.40.0.','Get-DhcpServerv4Lease -ScopeId 10.1.40.0']
]},

{id:'w-gpo',title:'GPO, politika gesel, LAPS',dev:['DC01'],
theory:['Politika gesel domene = Default Domain Policy (ali Set-ADDefaultDomainPasswordPolicy).','GPO ustvariš in povežeš na OU. Nastavitve v GPMC (gpmc.msc) ali Set-GPRegistryValue.','Windows LAPS (vgrajen v Server 2025): razširi shemo, daj računalnikom pravico pisanja gesla, nastavi GPO: Backup to AD, kompleksnost, dolžina, starost, šifriranje, zgodovina.','Neuporabljen del GPO onemogoči (User/Computer settings disabled).'],
ref:`Set-ADDefaultDomainPasswordPolicy -Identity skills.local -MaxPasswordAge 180.00:00:00 -MinPasswordLength 12 -MinPasswordAge 1.00:00:00 -ComplexityEnabled $true -LockoutThreshold 5 -LockoutDuration 00:30:00 -LockoutObservationWindow 00:30:00
New-GPO -Name "Firewall - Computers"
New-GPLink -Name "Firewall - Computers" -Target "OU=Computers,OU=SKILLS,DC=skills,DC=local"
(Get-GPO -Name "Firewall - Computers").GpoStatus = "UserSettingsDisabled"
Update-LapsADSchema
Set-LapsADComputerSelfPermission -Identity "OU=Computers,OU=SKILLS,DC=skills,DC=local"
# GPO: Computer Config > Admin Templates > System > LAPS
Get-LapsADPassword -Identity PAW-TIER0 -AsPlainText
gpupdate /force
gpresult /r`,
verify:['Get-ADDefaultDomainPasswordPolicy','Get-GPO -All','gpresult /r'],
steps:[
[P('DC01'),'Nastavi politiko gesel domene: max 180 dni, min dolžina 12, min starost 1 dan, kompleksnost, zaklep po 5 poskusih za 30 min, števec 30 min.','Set-ADDefaultDomainPasswordPolicy -Identity skills.local -MaxPasswordAge 180.00:00:00 -MinPasswordLength 12 -MinPasswordAge 1.00:00:00 -ComplexityEnabled $true -LockoutThreshold 5 -LockoutDuration 00:30:00 -LockoutObservationWindow 00:30:00'],
[P('DC01'),'Prikaži trenutno politiko gesel.','Get-ADDefaultDomainPasswordPolicy'],
[P('DC01'),'Ustvari GPO "Firewall - Computers".','New-GPO -Name "Firewall - Computers"'],
[P('DC01'),'Poveži ga na OU Computers pod SKILLS.','New-GPLink -Name "Firewall - Computers" -Target "OU=Computers,OU=SKILLS,DC=skills,DC=local"'],
[P('DC01'),'Razširi AD shemo za Windows LAPS.','Update-LapsADSchema'],
[P('DC01'),'Dovoli računalnikom v OU Computers zapis lastnega LAPS gesla.','Set-LapsADComputerSelfPermission -Identity "OU=Computers,OU=SKILLS,DC=skills,DC=local"'],
[P('DC01'),'Preberi LAPS geslo za PAW-TIER0 v čistem besedilu.','Get-LapsADPassword -Identity PAW-TIER0 -AsPlainText'],
[P('PAW-TIER0'),'Na odjemalcu takoj osveži politike.','gpupdate /force'],
[P('PAW-TIER0'),'Prikaži, katere politike veljajo.','gpresult /r']
]},

{id:'w-rdp',title:'RDP, požarni zid, varnostne kopije',dev:['vsi strežniki'],
theory:['RDP: fDenyTSConnections = 0, odpri pravilo Remote Desktop, NLA = UserAuthentication 1. V domeni raje z GPO.','Požarni zid: vsi trije profili vklopljeni; lokalna pravila ignoriraj z GPO (Apply local firewall rules: No).','Windows Server Backup: wbadmin.'],
ref:`Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name fDenyTSConnections -Value 0
Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server\\WinStations\\RDP-Tcp" -Name UserAuthentication -Value 1
Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True
Install-WindowsFeature Windows-Server-Backup
wbadmin start systemstatebackup -backupTarget:E: -quiet`,
verify:['Get-NetFirewallProfile | ft Name,Enabled','Get-NetFirewallRule -DisplayGroup "Remote Desktop"','wbadmin get versions'],
steps:[
[P('DC01'),'Dovoli RDP povezave (fDenyTSConnections = 0).','Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name fDenyTSConnections -Value 0'],
[P('DC01'),'Zahtevaj NLA (UserAuthentication = 1 na RDP-Tcp).','Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server\\WinStations\\RDP-Tcp" -Name UserAuthentication -Value 1'],
[P('DC01'),'Odpri pravila požarnega zidu za Remote Desktop.','Enable-NetFirewallRule -DisplayGroup "Remote Desktop"'],
[P('DC01'),'Vklopi požarni zid na vseh treh profilih.','Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True'],
[P('DC01'),'Namesti Windows Server Backup.','Install-WindowsFeature Windows-Server-Backup'],
[P('DC01'),'Naredi system state kopijo na E: brez vprašanj.','wbadmin start systemstatebackup -backupTarget:E: -quiet']
]},

{id:'w-rootca',title:'PKI: offline Root CA',dev:['ROOTCA (nedomenski, na koncu izklopljen)'],
theory:['Dvonivojska PKI: ROOTCA (Standalone Root, offline) → SUBCA (Enterprise Subordinate) → CRLCA (IIS, CDP/AIA).','Root: KSP RSA, 4096, SHA256, veljavnost 12 let; izdani certifikati 5 let; CRL na 6 mesecev, brez delta.','CDP/AIA nastaviš z certutil -setreg in kodami (1 objavi, 2 v CDP, 4 v CRL, 64 delta). Nato Restart-Service certsvc in certutil -crl.','Root certifikat in CRL objavi v AD: certutil -dspublish.'],
ref:`Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools
Install-AdcsCertificationAuthority -CAType StandaloneRootCA -CACommonName SKILLS-ROOT-CA -KeyLength 4096 -HashAlgorithmName SHA256 -CryptoProviderName "RSA#Microsoft Software Key Storage Provider" -ValidityPeriod Years -ValidityPeriodUnits 12
certutil -setreg CA\\DSConfigDN "CN=Configuration,DC=skills,DC=local"
certutil -setreg CA\\ValidityPeriod "Years"
certutil -setreg CA\\ValidityPeriodUnits 5
certutil -setreg CA\\CRLPeriod "Months"
certutil -setreg CA\\CRLPeriodUnits 6
certutil -setreg CA\\CRLDeltaPeriodUnits 0
certutil -setreg CA\\CRLPublicationURLs "1:C:\\Windows\\system32\\CertSrv\\CertEnroll\\%3%8.crl\\n2:http://pki.skills.local/crl/%3%8.crl"
certutil -setreg CA\\CACertPublicationURLs "1:C:\\Windows\\system32\\CertSrv\\CertEnroll\\%1_%3%4.crt\\n2:http://pki.skills.local/crl/%1_%3%4.crt"
Restart-Service certsvc
certutil -crl
# na DC01 (z datotekami iz ROOTCA)
certutil -dspublish -f ROOTCA_SKILLS-ROOT-CA.crt RootCA
certutil -dspublish -f SKILLS-ROOT-CA.crl ROOTCA`,
verify:['certutil -getreg CA\\CRLPeriodUnits','certutil -cainfo','pkiview.msc'],
steps:[
[P('ROOTCA'),'Na ROOTCA namesti vlogo ADCS Certification Authority.','Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools'],
[P('ROOTCA'),'Nastavi Standalone Root CA SKILLS-ROOT-CA, 4096, SHA256, KSP, 12 let.','Install-AdcsCertificationAuthority -CAType StandaloneRootCA -CACommonName SKILLS-ROOT-CA -KeyLength 4096 -HashAlgorithmName SHA256 -CryptoProviderName "RSA#Microsoft Software Key Storage Provider" -ValidityPeriod Years -ValidityPeriodUnits 12'],
[P('ROOTCA'),'Nastavi veljavnost izdanih certifikatov na 5 (enot).','certutil -setreg CA\\ValidityPeriodUnits 5'],
[P('ROOTCA'),'Nastavi enoto obdobja CRL na mesece.','certutil -setreg CA\\CRLPeriod Months'],
[P('ROOTCA'),'Nastavi objavo CRL na 6 mesecev.','certutil -setreg CA\\CRLPeriodUnits 6'],
[P('ROOTCA'),'Izklopi delta CRL.','certutil -setreg CA\\CRLDeltaPeriodUnits 0'],
[P('ROOTCA'),'Ponovno zaženi storitev CA.',['Restart-Service certsvc','net stop certsvc && net start certsvc']],
[P('ROOTCA'),'Objavi nov CRL.','certutil -crl'],
[P('DC01'),'Na DC01 objavi root certifikat ROOTCA_SKILLS-ROOT-CA.crt v AD (RootCA).','certutil -dspublish -f ROOTCA_SKILLS-ROOT-CA.crt RootCA']
]},

{id:'w-subca',title:'PKI: Enterprise SubCA in CRLCA',dev:['SUBCA','CRLCA','ROOTCA'],
theory:['SubCA: CAPolicy.inf v C:\\Windows pred namestitvijo. Install ustvari .req, ki ga podpiše ROOTCA.','Na ROOTCA: certreq -submit, certutil -resubmit <ID>, certreq -retrieve <ID>. Na SUBCA: certutil -installcert, nato zaženi certsvc.','CRLCA: IIS, mapa C:\\CRL, virtualna mapa crl, allowDoubleEscaping (delta CRL ima +), deljenje s Cert Publishers (Change), brez dedovanja.','Predloge (certtmpl.msc): Duplicate → nastavitve → objavi z Add-CATemplate.'],
ref:`# SUBCA
Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools
Install-AdcsCertificationAuthority -CAType EnterpriseSubordinateCA -CACommonName SKILLS-ENTERPRISE-CA -KeyLength 4096 -HashAlgorithmName SHA256 -CryptoProviderName "RSA#Microsoft Software Key Storage Provider"
# ROOTCA
certreq -submit C:\\SUBCA.req
certutil -resubmit 2
certreq -retrieve 2 C:\\SUBCA.crt
# SUBCA
certutil -installcert C:\\SUBCA.crt
Start-Service certsvc
certutil -setreg CA\\CRLPeriod "Weeks"
certutil -setreg CA\\CRLPeriodUnits 1
certutil -setreg CA\\CRLDeltaPeriod "Days"
certutil -setreg CA\\CRLDeltaPeriodUnits 1
certutil -setreg CA\\CRLPublicationURLs "65:C:\\Windows\\system32\\CertSrv\\CertEnroll\\%3%8%9.crl\\n65:\\\\CRLCA\\CRL\\%3%8%9.crl\\n6:http://pki.skills.local/crl/%3%8%9.crl"
Add-CATemplate -Name SkillsWeb -Force
# CRLCA
Install-WindowsFeature Web-Server -IncludeManagementTools
New-Item -Path C:\\CRL -ItemType Directory
New-WebVirtualDirectory -Site "Default Web Site" -Name crl -PhysicalPath C:\\CRL
Set-WebConfigurationProperty -PSPath "IIS:\\Sites\\Default Web Site\\crl" -Filter /system.webServer/security/requestFiltering -Name allowDoubleEscaping -Value True
New-SmbShare -Name CRL -Path C:\\CRL -ChangeAccess "SKILLS\\Cert Publishers"
icacls C:\\CRL /inheritance:d
icacls C:\\CRL /grant "SKILLS\\Cert Publishers:(OI)(CI)M"`,
verify:['certutil -ping','Get-CATemplate','pkiview.msc','certutil -url'],
steps:[
[P('SUBCA'),'Na SUBCA namesti Enterprise Subordinate CA SKILLS-ENTERPRISE-CA (4096, SHA256, KSP).','Install-AdcsCertificationAuthority -CAType EnterpriseSubordinateCA -CACommonName SKILLS-ENTERPRISE-CA -KeyLength 4096 -HashAlgorithmName SHA256 -CryptoProviderName "RSA#Microsoft Software Key Storage Provider"'],
[P('ROOTCA'),'Na ROOTCA oddaj zahtevek C:\\SUBCA.req.','certreq -submit C:\\SUBCA.req'],
[P('ROOTCA'),'Izdaj čakajoči zahtevek z ID 2.','certutil -resubmit 2'],
[P('ROOTCA'),'Prenesi izdani certifikat ID 2 v C:\\SUBCA.crt.','certreq -retrieve 2 C:\\SUBCA.crt'],
[P('SUBCA'),'Na SUBCA namesti certifikat C:\\SUBCA.crt.','certutil -installcert C:\\SUBCA.crt'],
[P('SUBCA'),'Zaženi storitev CA.',['Start-Service certsvc','net start certsvc']],
[P('SUBCA'),'Nastavi delta CRL na 1 (dan).','certutil -setreg CA\\CRLDeltaPeriodUnits 1'],
[P('SUBCA'),'Objavi predlogo SkillsWeb na CA.','Add-CATemplate -Name SkillsWeb -Force'],
[P('CRLCA'),'Na CRLCA namesti IIS.','Install-WindowsFeature Web-Server -IncludeManagementTools'],
[P('CRLCA'),'Ustvari virtualno mapo crl, ki kaže na C:\\CRL.','New-WebVirtualDirectory -Site "Default Web Site" -Name crl -PhysicalPath C:\\CRL'],
[P('CRLCA'),'Deli C:\\CRL kot CRL; Cert Publishers ima Change.','New-SmbShare -Name CRL -Path C:\\CRL -ChangeAccess "SKILLS\\Cert Publishers"'],
[P('CRLCA'),'Onemogoči dedovanje pravic na C:\\CRL (kopiraj obstoječe).','icacls C:\\CRL /inheritance:d']
]},

{id:'w-share',title:'Deljenje datotek, DFS in čas',dev:['DC01','DC02'],
theory:['SMB: New-SmbShare + NTFS pravice (icacls).','DFS Namespace: domain-based (DomainV2) koren \\\\skills.local\\Public.','Čas: PDC emulator se sinhronizira z zunanjim virom, ostali po domeni.'],
ref:`New-Item C:\\Shares\\Public -ItemType Directory
New-SmbShare -Name Public -Path C:\\Shares\\Public -FullAccess "SKILLS\\Domain Admins" -ReadAccess "SKILLS\\Domain Users"
Install-WindowsFeature FS-DFS-Namespace,FS-DFS-Replication -IncludeManagementTools
New-DfsnRoot -TargetPath \\\\DC01\\Public -Type DomainV2 -Path \\\\skills.local\\Public
w32tm /config /manualpeerlist:10.1.40.1 /syncfromflags:manual /reliable:yes /update
w32tm /query /status`,
verify:['Get-SmbShare','Get-DfsnRoot','w32tm /query /status'],
steps:[
[P('DC01'),'Deli C:\\Shares\\Public kot Public, Domain Users samo branje.','New-SmbShare -Name Public -Path C:\\Shares\\Public -ReadAccess "SKILLS\\Domain Users"'],
[P('DC01'),'Namesti DFS Namespace in Replication.','Install-WindowsFeature FS-DFS-Namespace,FS-DFS-Replication -IncludeManagementTools'],
[P('DC01'),'Ustvari domenski DFS koren \\\\skills.local\\Public s ciljem \\\\DC01\\Public.','New-DfsnRoot -TargetPath \\\\DC01\\Public -Type DomainV2 -Path \\\\skills.local\\Public'],
[P('DC01'),'Prikaži stanje časovne sinhronizacije.','w32tm /query /status'],
[P('DC01'),'Prikaži vse deljene mape.','Get-SmbShare']
]},

{id:'w-diag',title:'Diagnostika Windows',dev:['vsi'],
theory:['dcdiag in repadmin sta prva ukaza, ko AD ne dela.','nltest /dsgetdc preveri, ali odjemalec najde DC.','Test-ComputerSecureChannel -Repair popravi pokvarjeno zaupanje računalnika.'],
ref:`dcdiag
repadmin /replsummary
repadmin /syncall /AdeP
nltest /dsgetdc:skills.local
Test-ComputerSecureChannel -Repair
Get-Service NTDS,DNS,KDC,Netlogon
Resolve-DnsName _ldap._tcp.skills.local -Type SRV
Test-NetConnection dc01 -Port 389`,
verify:[],
steps:[
[P('DC01'),'Zaženi celoten test domenskega krmilnika.','dcdiag'],
[P('DC01'),'Prisili replikacijo vseh particij na vse DC-je.','repadmin /syncall /AdeP'],
[P('PAW-TIER0'),'Preveri, ali odjemalec najde DC za skills.local.','nltest /dsgetdc:skills.local'],
[P('PAW-TIER0'),'Popravi zaupanje računalnika z domeno.','Test-ComputerSecureChannel -Repair'],
[P('DC01'),'Preveri SRV zapis _ldap._tcp.skills.local.','Resolve-DnsName _ldap._tcp.skills.local -Type SRV'],
[P('DC01'),'Preveri, ali je LDAP (389) na dc02 dosegljiv.','Test-NetConnection dc02 -Port 389']
]}
]});
})();
