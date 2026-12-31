/* Modul B – Windows Server 2025. PowerShell: parametri v poljubnem vrstnem redu, velikost črk ni pomembna. */
(function(){
const P=h=>'['+h+'] PS C:\\>';
// naloga 2024: PF = polje v grafičnem vmesniku, S24 = sekcija po točki s pole, kopija = enakovredni zapisi kopiranja
const WS=P,A1=P('WIN-AD01'),A2=P('WIN-AD02'),RT=P('WIN-ROOTCA'),SB=P('WIN-SUBCA'),W11=P('WIN-W11CL'),PF=p=>p+' ›';
const S24=(k,...L)=>L.map(s=>{s.k=k;return s});
const kopija=(a,B)=>['Copy-Item','copy','cp'].flatMap(c=>B.map(b=>`${c} ${a} ${b}`));
window.TRACKS=window.TRACKS||[];
window.TRACKS.push({id:'win',name:'Windows Server',mode:'ps',labs:[

/* ---------- Naloga 2024 (Windows): domena creditbank.local, po uporabnikovem zapisku; grafični koraki so v vm (seznam za virtualko) ---------- */
{id:'w24-ad',title:'2024 · AD, DNS in GPO',dev:['WIN-AD01 10.1.40.10','WIN-AD02 .11','WIN-W11CL'],
theory:['Večino te naloge narediš v grafičnem vmesniku. Tukaj vadiš imena, vrednosti in ukaze za preverjanje, klikanje pa po seznamu »Na virtualki« spodaj.','Vrstni red celotne naloge: čisti posnetki (snapshot) → AD01 → DNS in objekti AD → AD02 → osnovni GPO → pki.creditbank.com in CRLCA → ROOTCA → SUBCA → predloge in spletni certifikat → autoenrollment → odjemalec.','WIN-AD02 mora imeti pred vključitvijo v domeno za DNS naslov AD01. Šele po povišanju velja: vsak DC najprej sebe, nato drugega. Vsi ostali imajo oba DC-ja.','OU-jev Users in Computers ne ustvarjaj v korenu domene (tam sta že vgrajena vsebnika), ampak pod OU CreditBank. Računalnike iz vsebnika Computers premakni v OU, sicer GPO nanje ne velja.','Politika gesel domene velja samo, če je v Default Domain Policy na korenu domene, ne v GPO na OU.','LAPS: najprej nastavi Backup directory = Active Directory; dokler je izklopljen, se druge nastavitve LAPS ne upoštevajo.','Zapis pki mora biti v coni creditbank.com. Vzdevek samo v creditbank.local je napačen.','Kloniraj samo čisto sliko, nikoli že povišanega DC-ja. Podvojen SID ali ponesrečeno povišanje rešiš z vrnitvijo na posnetek.','Aging: zapisek ima 14 dni za No-refresh in 14 dni za Refresh. Splošna vaja »DNS: cone, zapisi, aging« ima 7 + 7 (skupaj 14) – drži se tega, kar piše na poli.'],
ref:`# po povišanju WIN-AD01
dcdiag /q
net share
# DNS (grafično: cone 10.1.30, 10.1.40, 10.1.50 in creditbank.com, CNAME pki)
nslookup pki.creditbank.com
nslookup -type=srv _ldap._tcp.dc._msdcs.creditbank.local
# po povišanju WIN-AD02
repadmin /replsummary
# GPO in LAPS
Update-LapsADSchema
net accounts /domain
gpupdate /force
gpresult /h C:\\r.html`,
verify:['dcdiag /q','repadmin /replsummary','net accounts /domain','gpresult /h C:\\r.html'],
vm:[
['1. WIN-AD01',['Začni s čistim posnetkom. Nastavi ime WIN-AD01, statični IP, DNS nase in časovni pas UTC+1.','Server Manager → Add Roles and Features → AD DS in DNS → Promote: nov gozd creditbank.local, NetBIOS CREDITBANK, funkcijska raven privzeta. Geslo DSRM si zapiši.','Event Viewer → Windows Logs → Security → Properties → Maximum log size 4194304 KB.','ADUC: ustvari adm.jnovak in ga dodaj v Domain Admins. Od tu naprej delaj z njim.','Ponastavi geslo vgrajenega Administratorja domene.','ADAC (dsac.exe) → domena → Enable Recycle Bin (tega ni mogoče razveljaviti).']],
['2. DNS',['Reverse Lookup Zones → New Zone: Primary, v AD, na vse DC-je v gozdu, samo varne posodobitve. Trikrat: 10.1.30, 10.1.40, 10.1.50.','Na vsaki coni Properties → General → Aging: No-refresh 14 dni, Refresh 14 dni.','Strežnik DNS → Properties → Advanced → Enable automatic scavenging, 14 dni.','Nova cona naprej creditbank.com in v njej CNAME pki → win-crlca.creditbank.local.']],
['3. Struktura AD',['OU CreditBank, pod njim Administrators, Computers, Groups, Servers, Service accounts, Users; pod Servers še Windows, Linux in PKI.','Uporabniki janez.novak, miha.novak, tina.vodopivec, lara.pirih v OU Users, »User must change password at next logon«.','Premakni objekte na svoje mesto: adm.jnovak v Administrators, SUBCA in CRLCA v Servers\\PKI, odjemalec v Computers. DC-ja ostaneta v Domain Controllers.','V Groups ustvari globalno varnostno skupino »PKI – Web servers«, dodaj WIN-CRLCA$ in CRLCA ponovno zaženi.']],
['4. WIN-AD02',['Klon čiste slike, ime WIN-AD02, DNS = AD01, nato vključi v domeno.','AD DS in DNS → Promote: dodatni DC z DNS in Global Catalog.','Popravi DNS na obeh DC-jih (najprej sebe, nato drugega) in nastavi dnevnik Security na 4194304 KB.']],
['5. GPO',['Default Domain Policy → Password Policy: največ 180 dni, najmanj 1 dan, dolžina 12, kompleksnost.','Default Domain Policy → Account Lockout: 5 poskusov, zaklep 30 min, števec 30 min.','GPO za LAPS na OU Computers (Administrative Templates → System → LAPS): Backup directory = Active Directory, dolžina 14, vsi znaki, 30 dni, šifriranje, zgodovina 3.','GPO za požarni zid na OU Computers: vsi trije profili On, Inbound Block, Outbound Allow, Apply local firewall rules = No.','GPO za RDP na OU CreditBank in Domain Controllers: Allow users to connect remotely = Enabled, Require NLA = Enabled.','V GPMC pri vsakem GPO izklopi neuporabljeni del (GPO Status).']]],
steps:[
...S24('1 AD',
[PF('AD DS › Root domain name'),'Vpiši ime nove korenske domene s pole 2024.','creditbank.local',null,'txt'],
[PF('AD DS › NetBIOS domain name'),'Vpiši ime NetBIOS domene.','CREDITBANK',null,'txt'],
[PF('Event Viewer › Security › Maximum log size (KB)'),'Nastavi največjo velikost dnevnika Security na 4 GB (vpiši v KB).','4194304','4 × 1024 × 1024.','txt'],
[A1,'Preveri domenski krmilnik; izpišejo naj se samo napake.','dcdiag /q'],
[A1,'Preveri, ali sta deljeni mapi SYSVOL in NETLOGON.',['net share','Get-SmbShare']]),
...S24('2 DNS',
[PF('DNS › Reverse zone › Network ID'),'Vpiši ID omrežja obratne cone za 10.1.30.0/24.','10.1.30',null,'txt'],
[PF('DNS › Reverse zone › Network ID'),'Vpiši ID omrežja obratne cone za 10.1.40.0/24.','10.1.40',null,'txt'],
[PF('DNS › Reverse zone › Network ID'),'Vpiši ID omrežja obratne cone za 10.1.50.0/24.','10.1.50',null,'txt'],
[PF('DNS › Forward zone › Zone name'),'Vpiši ime cone, v kateri bo zapis za splet PKI.','creditbank.com',null,'txt'],
[PF('DNS › New Alias (CNAME) › Alias name'),'Vpiši vzdevek za splet PKI.','pki',null,'txt'],
[PF('DNS › New Alias (CNAME) › FQDN for target host'),'Vpiši polno ime strežnika, na katerega kaže vzdevek (WIN-CRLCA).',['win-crlca.creditbank.local','win-crlca.creditbank.local.','WIN-CRLCA.creditbank.local'],null,'txt'],
[W11,'Z odjemalca preveri ime pki.creditbank.com.',['nslookup pki.creditbank.com','Resolve-DnsName pki.creditbank.com']],
[W11,'Z odjemalca preveri zapis SRV _ldap._tcp.dc._msdcs.creditbank.local (našteti mora vse DC-je).',['nslookup -type=srv _ldap._tcp.dc._msdcs.creditbank.local','Resolve-DnsName _ldap._tcp.dc._msdcs.creditbank.local -Type SRV']]),
...S24('4 WIN-AD02',
[PF('WIN-AD02 › IPv4 › Preferred DNS'),'Pred vključitvijo v domeno: vpiši prednostni DNS za WIN-AD02.','10.1.40.10',null,'txt'],
[PF('WIN-AD02 › IPv4 › Preferred DNS'),'Po povišanju v DC: vpiši prednostni DNS za WIN-AD02.','10.1.40.11',null,'txt'],
[PF('WIN-AD01 › IPv4 › Alternate DNS'),'Po povišanju AD02: vpiši nadomestni DNS za WIN-AD01.','10.1.40.11',null,'txt'],
[A2,'Prikaži povzetek replikacije med DC-jema.','repadmin /replsummary']),
...S24('5 GPO',
[A1,'Pripravi shemo AD za Windows LAPS.','Update-LapsADSchema'],
[A1,'Preveri politiko gesel in zaklepa za domeno.','net accounts /domain'],
[W11,'Na odjemalcu takoj uveljavi vse politike.','gpupdate /force'],
[W11,'Poročilo o veljavnih politikah zapiši v C:\\r.html.','gpresult /h C:\\r.html'])
]},

{id:'w24-pki',title:'2024 · PKI: ROOTCA, SUBCA in CRLCA',dev:['WIN-CRLCA .14','WIN-ROOTCA .12','WIN-SUBCA .13','WIN-AD01'],
theory:['Najprej pripravi DNS pki.creditbank.com in splet na CRLCA (točka 9), šele nato namesti CA: naslovi CRL in AIA se zapišejo v certifikat ob izdaji in jih pozneje ne moreš popraviti.','CAPolicy.inf mora biti v C:\\Windows PRED namestitvijo AD CS (prebere se samo takrat). Shranjena mora biti kot ANSI, z ravnimi narekovaji in brez končnice .txt.','ROOTCA ni v domeni in je na koncu izklopljen. Ime CA se po namestitvi ne da spremeniti: napačno ime pomeni vrnitev na posnetek.','Veljavnost 5 let nastavi na ROOTCA, preden izda certifikat za SUBCA.','Naslov HTTP je za odjemalce (Include in CDP), naslov UNC \\\\WIN-CRLCA\\CRL za objavo (Publish). Osnovni in delta CRL nikoli v isto datoteko.','Skupina Cert Publishers in račun WIN-SUBCA$ potrebujeta Modify v deljenju IN v NTFS, ker velja strožja pravica.','Napake spleta: 401 = anonimni dostop ali pravice; 403.14 = Directory Browsing je izklopljen; 403.4 = zahtevan SSL; 500.19 = slab ali neberljiv web.config.','Napake CA: 0x80092013 = naslov CRL ni dosegljiv (certifikat ni pokvarjen); 0x8007139f = baza CA že ima certifikat, vrni se na posnetek.','certutil -dspublish objavi root v AD, za zaupanje na odjemalcih pa dodaj še GPO (Trusted Root Certification Authorities).','Ni certifikata? Po vrsti: povezava GPO in OU → predloga objavljena → pravici Enroll in Autoenroll → zaupanje v root → dnevnik CertificateServicesClient-Lifecycle.'],
ref:`# WIN-CRLCA
Copy-Item C:\\SloSkills\\web.config C:\\CRL
# WIN-ROOTCA
certutil -setreg CA\\ValidityPeriod "Years"
certutil -setreg CA\\ValidityPeriodUnits 5
certutil -setreg CA\\CRLPeriod "Months"
certutil -setreg CA\\CRLPeriodUnits 6
certutil -setreg CA\\CRLDeltaPeriodUnits 0
Restart-Service certsvc
# CDP: http://pki.creditbank.com/crl/root.crl   AIA: http://pki.creditbank.com/crl/root.crt
# WIN-AD01
certutil -dspublish -f C:\\root.cer RootCA
# WIN-SUBCA
Copy-Item C:\\SloSkills\\CAPolicy.inf C:\\Windows
certutil -installcert C:\\subca.cer
Start-Service certsvc
certutil -setreg CA\\CRLPeriod "Weeks"
certutil -setreg CA\\CRLPeriodUnits 1
certutil -setreg CA\\CRLDeltaPeriod "Days"
certutil -setreg CA\\CRLDeltaPeriodUnits 1
Restart-Service certsvc
# CDP: http://pki.creditbank.com/crl/sub.crl in subdelta.crl   AIA: http://pki.creditbank.com/crl/sub.crt
# objava: \\\\WIN-CRLCA\\CRL\\sub.crl in \\\\WIN-CRLCA\\CRL\\subdelta.crl
certutil -crl
certutil -verify -urlfetch C:\\subca.cer
pkiview.msc
# odjemalec
gpupdate /force
certlm.msc
certmgr.msc`,
verify:['pkiview.msc','certutil -verify -urlfetch C:\\subca.cer','certlm.msc','certmgr.msc'],
vm:[
['9. WIN-CRLCA (najprej)',['Vključi v domeno, namesti IIS, ustvari C:\\CRL.','Deli mapo kot CRL. V deljenju in NTFS: Cert Publishers in WIN-SUBCA$ = Modify, SYSTEM in Administrators = Full control, lokalna IIS_IUSRS = Read & execute. V NTFS izklopi dedovanje.','IIS → Default Web Site → Add Virtual Directory: alias crl, pot C:\\CRL.','Na crl vklopi Directory Browsing, Anonymous Authentication in Request Filtering → Allow double escaping (ali kopiraj web.config).','Z drugega računalnika odpri http://pki.creditbank.com/crl/.']],
['7. WIN-ROOTCA',['Pusti ga v delovni skupini. AD CS → Certification Authority → Standalone → Root CA.','RSA Microsoft Software KSP, 4096, SHA256, ime CREDITBANK-ROOT-CA, veljavnost 12 let.','Properties → Extensions: naslov root.crl z Include in CDP in naslov root.crt z Include in AIA.','certlm.msc: izvozi certifikat brez zasebnega ključa (Base-64) v C:\\root.cer. CRL je v C:\\Windows\\System32\\CertSrv\\CertEnroll.','Na CRLCA v C:\\CRL kopiraj root.crl in root.crt.','GPO na korenu domene (PKI - Root CA trust): uvozi root v Trusted Root Certification Authorities.']],
['8. WIN-SUBCA',['Vključi v domeno, kopiraj CAPolicy.inf, nato AD CS → Enterprise → Subordinate CA, KSP, 4096, SHA256, ime CREDITBANK-ENTERPRISE-CA, zahtevek v C:\\subca.req.','Na ROOTCA: Submit new request → Pending Requests → Issue, izvozi certifikat (DER) in ga prenesi na SUBCA.','Extensions: sub.crl in subdelta.crl (HTTP, Include in CDP), sub.crl in subdelta.crl (UNC, Publish), sub.crt (AIA).','Publish New CRL in Delta CRL; v C:\\CRL na CRLCA mora biti pet datotek: root.crl, root.crt, sub.crl, sub.crt, subdelta.crl.','Izklopi ROOTCA.']],
['10. Predloge in GPO',['Podvoji 4 predloge (User, Workstation, Web, Domain Controller Authentication). Najprej Compatibility: Windows 10 / Server 2016, nato 1 leto, obnova 6 tednov, RSA 2048, SHA256, KSP, brez objave v AD.','Creditbank User: ime CN, dodatno UPN; Domain Users: Read, Enroll, Autoenroll; ključ se ne izvaža.','Creditbank Workstation: ime DNS, dodatno DNS; Domain Users in Domain Computers: Read, Enroll, Autoenroll.','Creditbank Web: ime v zahtevku, ključ se lahko izvozi; skupina »PKI – Web servers«: Read, Enroll, Autoenroll.','Creditbank Domain Controller Authentication: ime None, dodatno DNS; Domain Controllers: Read, Enroll, Autoenroll.','Objavi vse štiri (Certificate Template to Issue), vgrajene predloge odstrani.','Na CRLCA zahtevaj certifikat Web (CN in DNS pki.creditbank.com), v IIS dodaj vezavo HTTPS 443. HTTP pusti za CRL.','Trije GPO za Auto-Enrollment (Enabled, obe kljukici): DC na Domain Controllers, računalniki in strežniki na CreditBank, uporabniki na koren domene. Neuporabljeni del izklopi.','Prijavi se kot vsak od štirih uporabnikov in v certmgr.msc preveri certifikat; računalnik preveri v certlm.msc kot adm.jnovak.']]],
steps:[
...S24('9 CRLCA',
[PF('IIS › Add Virtual Directory › Alias'),'Vpiši vzdevek navidezne mape za CRL.','crl',null,'txt'],
[PF('IIS › Add Virtual Directory › Physical path'),'Vpiši mapo, na katero kaže.','C:\\CRL',null,'txt'],
[WS('WIN-CRLCA'),'Kopiraj C:\\SloSkills\\web.config v C:\\CRL.',kopija('C:\\SloSkills\\web.config',['C:\\CRL','C:\\CRL\\','C:\\CRL\\web.config'])],
[PF('Brskalnik na WIN-W11CL'),'Vpiši naslov, s katerim preveriš mapo CRL (prek pki.creditbank.com).',['http://pki.creditbank.com/crl/','http://pki.creditbank.com/crl'],null,'txt']),
...S24('7 ROOTCA',
[PF('AD CS › CA name'),'Vpiši ime korenskega CA s pole.','CREDITBANK-ROOT-CA',null,'txt'],
[RT,'Enota veljavnosti izdanih certifikatov naj bodo leta (Years).','certutil -setreg CA\\ValidityPeriod "Years"'],
[RT,'Izdani certifikati naj veljajo 5 enot.','certutil -setreg CA\\ValidityPeriodUnits 5'],
[RT,'Enota obdobja CRL naj bodo meseci (Months).','certutil -setreg CA\\CRLPeriod "Months"'],
[RT,'CRL naj se izda na pol leta (6 enot).','certutil -setreg CA\\CRLPeriodUnits 6'],
[RT,'Izklopi delta CRL.','certutil -setreg CA\\CRLDeltaPeriodUnits 0'],
[RT,'Ponovno zaženi storitev CA (certsvc).',['Restart-Service certsvc','net stop certsvc && net start certsvc']],
[PF('ROOTCA › Extensions › CDP'),'Vpiši naslov HTTP za CRL korenskega CA (root.crl).','http://pki.creditbank.com/crl/root.crl',null,'txt'],
[PF('ROOTCA › Extensions › AIA'),'Vpiši naslov HTTP za certifikat korenskega CA (root.crt).','http://pki.creditbank.com/crl/root.crt',null,'txt'],
[A1,'Na WIN-AD01 objavi C:\\root.cer v AD kot korenski CA.','certutil -dspublish -f C:\\root.cer RootCA']),
...S24('8 SUBCA',
[SB,'Pred namestitvijo AD CS kopiraj C:\\SloSkills\\CAPolicy.inf v C:\\Windows.',kopija('C:\\SloSkills\\CAPolicy.inf',['C:\\Windows','C:\\Windows\\','C:\\Windows\\CAPolicy.inf'])],
[PF('AD CS › CA name'),'Vpiši ime podrejenega CA s pole.','CREDITBANK-ENTERPRISE-CA',null,'txt'],
[SB,'Namesti izdani certifikat C:\\subca.cer.','certutil -installcert C:\\subca.cer'],
[SB,'Zaženi storitev CA (certsvc).',['Start-Service certsvc','net start certsvc']],
[SB,'Enota obdobja CRL naj bodo tedni (Weeks).','certutil -setreg CA\\CRLPeriod "Weeks"'],
[SB,'CRL naj se izda vsak teden (1 enota).','certutil -setreg CA\\CRLPeriodUnits 1'],
[SB,'Enota obdobja delta CRL naj bodo dnevi (Days).','certutil -setreg CA\\CRLDeltaPeriod "Days"'],
[SB,'Delta CRL naj se izda vsak dan (1 enota).','certutil -setreg CA\\CRLDeltaPeriodUnits 1'],
[SB,'Ponovno zaženi storitev CA (certsvc).',['Restart-Service certsvc','net stop certsvc && net start certsvc']],
[PF('SUBCA › Extensions › CDP (Include in CDP)'),'Vpiši naslov HTTP za CRL podrejenega CA (sub.crl).','http://pki.creditbank.com/crl/sub.crl',null,'txt'],
[PF('SUBCA › Extensions › CDP (Include in CDP)'),'Vpiši naslov HTTP za delta CRL (subdelta.crl).','http://pki.creditbank.com/crl/subdelta.crl',null,'txt'],
[PF('SUBCA › Extensions › CDP (Publish CRLs)'),'Vpiši pot UNC, kamor CA sam objavlja sub.crl (deljenje CRL na WIN-CRLCA).','\\\\WIN-CRLCA\\CRL\\sub.crl',null,'txt'],
[PF('SUBCA › Extensions › CDP (Publish Delta CRLs)'),'Vpiši pot UNC za subdelta.crl.','\\\\WIN-CRLCA\\CRL\\subdelta.crl',null,'txt'],
[PF('SUBCA › Extensions › AIA'),'Vpiši naslov HTTP za certifikat podrejenega CA (sub.crt).','http://pki.creditbank.com/crl/sub.crt',null,'txt'],
[SB,'Objavi nov CRL in delta CRL.','certutil -crl'],
[SB,'Preveri certifikat C:\\subca.cer skupaj z vsemi naslovi CRL in AIA.','certutil -verify -urlfetch C:\\subca.cer'],
[SB,'Odpri konzolo za pregled stanja PKI.','pkiview.msc']),
...S24('10 Certifikati',
[PF('Zahtevek › Subject › Full DN'),'Vpiši ime (CN) spletnega certifikata za pki.creditbank.com.','CN=pki.creditbank.com',null,'txt'],
[PF('Zahtevek › Alternative name › DNS'),'Vpiši ime DNS (SAN) za isti certifikat.','pki.creditbank.com',null,'txt'],
[W11,'Na odjemalcu uveljavi GPO za samodejno izdajo.','gpupdate /force'],
[W11,'Odpri certifikate računalnika.','certlm.msc'],
[W11,'Odpri certifikate prijavljenega uporabnika.','certmgr.msc'],
[PF('Brskalnik na WIN-W11CL'),'Vpiši naslov, s katerim preveriš spletni certifikat (HTTPS).',['https://pki.creditbank.com/','https://pki.creditbank.com'],null,'txt'])
]},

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

/* ---------- Naloga 2022 (Windows): zahteve, ki jih pola 2024 ni imela; domena skills.local ---------- */
{id:'w22-ad',title:'2022 · Stroga gesla in lokacije AD',dev:['DC01'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop B; imena, domena in naslovi so iz tega trenerja. Ukazi so po uradni dokumentaciji, na virtualki še niso preizkušeni.','Politika gesel iz GPO velja za celo domeno. Strožja pravila za skrbnike nastaviš s fino politiko gesel (PSO), ki jo dodeliš globalni varnostni skupini ali uporabniku, nikoli OU.','Če za uporabnika velja več politik, zmaga tista z nižjo prednostjo (Precedence).','Čas zaklepa 0 pomeni, da račun ostane zaklenjen, dokler ga skrbnik ne odklene.','Lokacija AD (Site) odjemalcu po njegovem podomrežju pove, kateri domenski krmilnik mu je najbližji. Podomrežje brez lokacije dobi naključnega.','Nova lokacija, ustvarjena v PowerShellu, ni v nobeni povezavi med lokacijami – dodaj jo sam.'],
ref:`New-ADGroup -Name Skrbniki -GroupScope Global
New-ADFineGrainedPasswordPolicy -Name PSO-Skrbniki -Precedence 10 -MinPasswordLength 12 -MaxPasswordAge 120.00:00:00 -ComplexityEnabled $true -ReversibleEncryptionEnabled $false
Set-ADFineGrainedPasswordPolicy -Identity PSO-Skrbniki -LockoutThreshold 5 -LockoutDuration 0 -LockoutObservationWindow 0.00:30:00
Add-ADFineGrainedPasswordPolicySubject -Identity PSO-Skrbniki -Subjects Skrbniki
Get-ADUserResultantPasswordPolicy -Identity adm.jnovak
Unlock-ADAccount -Identity adm.jnovak
# lokacije
Get-ADReplicationSite -Identity Default-First-Site-Name | Rename-ADObject -NewName LJUBLJANA
New-ADReplicationSite -Name MARIBOR
New-ADReplicationSubnet -Name 10.1.40.0/24 -Site LJUBLJANA
New-ADReplicationSubnet -Name 10.1.10.0/24 -Site LJUBLJANA
New-ADReplicationSubnet -Name 10.2.40.0/24 -Site MARIBOR
New-ADReplicationSubnet -Name 10.2.10.0/24 -Site MARIBOR
Set-ADReplicationSiteLink -Identity DEFAULTIPSITELINK -SitesIncluded @{Add="MARIBOR"} -ReplicationFrequencyInMinutes 15
Get-ADReplicationSubnet -Filter *
Get-ADReplicationSiteLink -Filter *`,
verify:['Get-ADUserResultantPasswordPolicy -Identity adm.jnovak','Get-ADReplicationSubnet -Filter *','Get-ADReplicationSiteLink -Filter *'],
steps:[
...S24('1 Stroga gesla',
[P('DC01'),'Ustvari globalno varnostno skupino Skrbniki.','New-ADGroup -Name Skrbniki -GroupScope Global'],
[P('DC01'),'Ustvari fino politiko gesel PSO-Skrbniki s prednostjo 10: vsaj 12 znakov, veljavnost 120 dni, zapletenost vklopljena, reverzibilno šifriranje izklopljeno.','New-ADFineGrainedPasswordPolicy -Name PSO-Skrbniki -Precedence 10 -MinPasswordLength 12 -MaxPasswordAge 120.00:00:00 -ComplexityEnabled $true -ReversibleEncryptionEnabled $false'],
[P('DC01'),'Politiki PSO-Skrbniki nastavi zaklep po 5 napačnih geslih. Račun naj ostane zaklenjen, dokler ga ne odklene skrbnik (0), števec napak pa naj se ponastavi po 30 minutah.',['0','0.00:00:00','00:00:00'].flatMap(t=>['0.00:30:00','00:30:00'].map(o=>`Set-ADFineGrainedPasswordPolicy -Identity PSO-Skrbniki -LockoutThreshold 5 -LockoutDuration ${t} -LockoutObservationWindow ${o}`))],
[P('DC01'),'Politiko PSO-Skrbniki dodeli skupini Skrbniki.','Add-ADFineGrainedPasswordPolicySubject -Identity PSO-Skrbniki -Subjects Skrbniki'],
[P('DC01'),'Preveri, katera politika gesel velja za uporabnika adm.jnovak.',['Get-ADUserResultantPasswordPolicy -Identity adm.jnovak','Get-ADUserResultantPasswordPolicy adm.jnovak']],
[P('DC01'),'Odkleni račun adm.jnovak.',['Unlock-ADAccount -Identity adm.jnovak','Unlock-ADAccount adm.jnovak']]),
...S24('2 Lokacije',
[P('DC01'),'Lokacijo Default-First-Site-Name preimenuj v LJUBLJANA (poišči jo in rezultat pošlji ukazu za preimenovanje objekta).',['Get-ADReplicationSite -Identity Default-First-Site-Name | Rename-ADObject -NewName LJUBLJANA','Get-ADReplicationSite Default-First-Site-Name | Rename-ADObject -NewName LJUBLJANA']],
[P('DC01'),'Ustvari lokacijo MARIBOR.',['New-ADReplicationSite -Name MARIBOR','New-ADReplicationSite MARIBOR']],
[P('DC01'),'Omrežje strežnikov 10.1.40.0/24 dodaj v lokacijo LJUBLJANA.','New-ADReplicationSubnet -Name 10.1.40.0/24 -Site LJUBLJANA'],
[P('DC01'),'Omrežje uporabnikov 10.1.10.0/24 dodaj v lokacijo LJUBLJANA.','New-ADReplicationSubnet -Name 10.1.10.0/24 -Site LJUBLJANA'],
[P('DC01'),'Omrežje strežnikov 10.2.40.0/24 dodaj v lokacijo MARIBOR.','New-ADReplicationSubnet -Name 10.2.40.0/24 -Site MARIBOR'],
[P('DC01'),'Omrežje uporabnikov 10.2.10.0/24 dodaj v lokacijo MARIBOR.','New-ADReplicationSubnet -Name 10.2.10.0/24 -Site MARIBOR'],
[P('DC01'),'Povezavi DEFAULTIPSITELINK dodaj lokacijo MARIBOR in replikacijo nastavi na 15 minut (v enem ukazu).','Set-ADReplicationSiteLink -Identity DEFAULTIPSITELINK -SitesIncluded @{Add="MARIBOR"} -ReplicationFrequencyInMinutes 15'],
[P('DC01'),'Prikaži vsa podomrežja in njihove lokacije.','Get-ADReplicationSubnet -Filter *'])
]},

{id:'w22-fs',title:'2022 · Podatkovni strežnik: DFS, kvote, filtri',dev:['FS01'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop B; imena, domena in naslovi so iz tega trenerja. Ukazi so po uradni dokumentaciji, na virtualki še niso preizkušeni.','Imenski prostor DFS da uporabnikom eno pot (\\\\skills.local\\DFS), za katero lahko strežnik kadar koli zamenjaš.','Access-based enumeration: uporabnik vidi samo mape, ki jih sme brati. V imenskem prostoru in v deljenju ga vklopiš posebej.','Skupina oddelka sme v svoji mapi vse, same mape pa ne sme izbrisati ali preimenovati: na mapi dobi samo branje in dodajanje, poln dostop pa se deduje na vsebino (OI)(CI)(IO).','Samodejna kvota (AutoQuota) velja za vse obstoječe in prihodnje podmape. Predloga 5 GB Limit je v sistemu že pripravljena.','Na eni poti je lahko samo en filter datotek (File Screen), zato so vse skupine datotek v istem. Aktivni filter shranjevanje prepreči, pasivni ga samo zapiše.'],
ref:`Install-WindowsFeature FS-DFS-Namespace,FS-Resource-Manager -IncludeManagementTools
New-Item C:\\DFSRoots\\DFS -ItemType Directory
New-SmbShare -Name DFS -Path C:\\DFSRoots\\DFS -ReadAccess Everyone
New-DfsnRoot -Path \\\\skills.local\\DFS -TargetPath \\\\FS01\\DFS -Type DomainV2 -EnableAccessBasedEnumeration $true
New-SmbShare -Name corp_data -Path E:\\corp_data -FullAccess "SKILLS\\Zaposleni" -FolderEnumerationMode AccessBased
icacls E:\\corp_data /inheritance:d
icacls E:\\corp_data /remove:g Users
icacls E:\\corp_data /grant "SKILLS\\Zaposleni:(RX)"
New-DfsnFolder -Path \\\\skills.local\\DFS\\corp_data -TargetPath \\\\FS01\\corp_data
New-Item E:\\corp_data\\Marketing -ItemType Directory
icacls E:\\corp_data\\Marketing /grant "SKILLS\\Marketing:(RX,WD,AD)"
icacls E:\\corp_data\\Marketing /grant "SKILLS\\Marketing:(OI)(CI)(IO)F"
# kvota
Set-FsrmSetting -SmtpServer smtp.skills.local -AdminEmailAddress skrbnik@skills.local
$obvestilo = New-FsrmAction -Type Email -MailTo "[Admin Email]" -Subject FSRM -Body Opozorilo
$meja = New-FsrmQuotaThreshold -Percentage 100 -Action $obvestilo
Set-FsrmQuotaTemplate -Name "5 GB Limit" -Threshold $meja -UpdateDerived
New-FsrmAutoQuota -Path E:\\corp_data -Template "5 GB Limit"
# vrste datotek
New-FsrmFileScreen -Path E:\\corp_data -IncludeGroup "Audio and Video Files","Executable Files" -Active -Notification $obvestilo
Get-FsrmAutoQuota
Get-FsrmFileScreen`,
verify:['Get-FsrmAutoQuota','Get-FsrmFileScreen'],
steps:[
...S24('1 DFS in pravice',
[P('FS01'),'Namesti imenski prostor DFS in upravitelja virov datotečnega strežnika (FSRM) z orodji.',['Install-WindowsFeature FS-DFS-Namespace,FS-Resource-Manager -IncludeManagementTools','Install-WindowsFeature FS-Resource-Manager,FS-DFS-Namespace -IncludeManagementTools']],
[P('FS01'),'Ustvari mapo C:\\DFSRoots\\DFS.',['New-Item C:\\DFSRoots\\DFS -ItemType Directory','New-Item -Path C:\\DFSRoots\\DFS -ItemType Directory','mkdir C:\\DFSRoots\\DFS']],
[P('FS01'),'Mapo C:\\DFSRoots\\DFS deli kot DFS, vsi (Everyone) samo berejo.','New-SmbShare -Name DFS -Path C:\\DFSRoots\\DFS -ReadAccess Everyone'],
[P('FS01'),'Ustvari domenski koren \\\\skills.local\\DFS s ciljem \\\\FS01\\DFS. Uporabnik naj vidi samo mape, ki jih sme brati.','New-DfsnRoot -Path \\\\skills.local\\DFS -TargetPath \\\\FS01\\DFS -Type DomainV2 -EnableAccessBasedEnumeration $true'],
[P('FS01'),'Mapo E:\\corp_data deli kot corp_data: skupina SKILLS\\Zaposleni ima poln dostop, prikaz map je odvisen od pravic.','New-SmbShare -Name corp_data -Path E:\\corp_data -FullAccess "SKILLS\\Zaposleni" -FolderEnumerationMode AccessBased'],
[P('FS01'),'Na E:\\corp_data izklopi dedovanje, podedovane pravice pa pretvori v eksplicitne.','icacls E:\\corp_data /inheritance:d'],
[P('FS01'),'S pravic mape E:\\corp_data odstrani lokalno skupino Users.',['icacls E:\\corp_data /remove:g Users','icacls E:\\corp_data /remove Users','icacls E:\\corp_data /remove:g "BUILTIN\\Users"','icacls E:\\corp_data /remove "BUILTIN\\Users"']],
[P('FS01'),'Skupini SKILLS\\Zaposleni na E:\\corp_data dodaj branje in izvajanje (RX), samo na tej mapi.',['icacls E:\\corp_data /grant "SKILLS\\Zaposleni:(RX)"','icacls E:\\corp_data /grant "SKILLS\\Zaposleni:RX"']],
[P('FS01'),'V imenski prostor dodaj mapo \\\\skills.local\\DFS\\corp_data s ciljem \\\\FS01\\corp_data.','New-DfsnFolder -Path \\\\skills.local\\DFS\\corp_data -TargetPath \\\\FS01\\corp_data'],
[P('FS01'),'Ustvari mapo oddelka E:\\corp_data\\Marketing.',['New-Item E:\\corp_data\\Marketing -ItemType Directory','New-Item -Path E:\\corp_data\\Marketing -ItemType Directory','mkdir E:\\corp_data\\Marketing']],
[P('FS01'),'Skupini SKILLS\\Marketing na mapi Marketing dovoli branje in izvajanje (RX), dodajanje datotek (WD) in podmap (AD) – v tem vrstnem redu, samo na tej mapi. Izbrisati je tako ne more.','icacls E:\\corp_data\\Marketing /grant "SKILLS\\Marketing:(RX,WD,AD)"'],
[P('FS01'),'Skupini SKILLS\\Marketing dodaj poln dostop, ki velja samo za vsebino mape: deduje se na datoteke in podmape, na sami mapi pa ne velja.',['icacls E:\\corp_data\\Marketing /grant "SKILLS\\Marketing:(OI)(CI)(IO)F"','icacls E:\\corp_data\\Marketing /grant "SKILLS\\Marketing:(OI)(CI)(IO)(F)"','icacls E:\\corp_data\\Marketing /grant "SKILLS\\Marketing:(CI)(OI)(IO)F"']]),
...S24('2 Kvota',
[P('FS01'),'Za obvestila FSRM nastavi strežnik smtp.skills.local in skrbnika skrbnik@skills.local.','Set-FsrmSetting -SmtpServer smtp.skills.local -AdminEmailAddress skrbnik@skills.local'],
[P('FS01'),'V spremenljivko $obvestilo shrani dejanje: e-pošta na naslov skrbnika iz nastavitev (oznaka [Admin Email]), zadeva FSRM, besedilo Opozorilo.',['$obvestilo = New-FsrmAction -Type Email -MailTo "[Admin Email]" -Subject FSRM -Body Opozorilo','$obvestilo = New-FsrmAction Email -MailTo "[Admin Email]" -Subject FSRM -Body Opozorilo']],
[P('FS01'),'V spremenljivko $meja shrani prag 100 %, ki sproži $obvestilo.','$meja = New-FsrmQuotaThreshold -Percentage 100 -Action $obvestilo'],
[P('FS01'),'Vgrajeni predlogi »5 GB Limit« dodaj prag $meja in spremembo prenesi na kvote, ki so že narejene iz nje.','Set-FsrmQuotaTemplate -Name "5 GB Limit" -Threshold $meja -UpdateDerived'],
[P('FS01'),'Predlogo »5 GB Limit« uporabi na E:\\corp_data tako, da velja za vse obstoječe in prihodnje podmape.','New-FsrmAutoQuota -Path E:\\corp_data -Template "5 GB Limit"'],
[P('FS01'),'Prikaži samodejne kvote.','Get-FsrmAutoQuota']),
...S24('3 Vrste datotek',
[P('FS01'),'Na E:\\corp_data prepreči shranjevanje datotek iz skupin »Audio and Video Files« in »Executable Files«, o kršitvi naj skrbnika obvesti $obvestilo.',['"Audio and Video Files","Executable Files"','"Executable Files","Audio and Video Files"'].flatMap(g=>[' -Active',''].map(x=>`New-FsrmFileScreen -Path E:\\corp_data -IncludeGroup ${g}${x} -Notification $obvestilo`))],
[P('FS01'),'Prikaži filtre datotek.','Get-FsrmFileScreen'])
]},

{id:'w22-klient',title:'2022 · Rezervacija DHCP in AppLocker',dev:['DC01','PC01'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop B; imena, domena in naslovi so iz tega trenerja. Ukazi so po uradni dokumentaciji, na virtualki še niso preizkušeni.','Rezervacija poveže naslov MAC z naslovom IP: naprava dobi vedno istega, nastavitve pa še vedno iz obsega.','AppLocker dovoli zagon samo programom, ki jih pokriva kakšno pravilo. Ko ima zbirka vsaj eno pravilo, je vse drugo prepovedano – zato najprej privzeta pravila.','Pravila uveljavlja storitev Application Identity. Brez nje AppLocker ne blokira ničesar.','Pravilo po izdajatelju ali zgostitvi (hash) velja ne glede na mapo, pravilo po poti pa samo v njej. Zgostitev je rezerva: uporabi se, če program ni podpisan.'],
ref:`Add-DhcpServerv4Scope -Name Racunalniki -StartRange 10.1.10.101 -EndRange 10.1.10.120 -SubnetMask 255.255.255.0 -LeaseDuration 3.00:00:00
Set-DhcpServerv4OptionValue -ScopeId 10.1.10.0 -Router 10.1.10.1 -DnsServer 10.1.40.10 -DnsDomain skills.local
Add-DhcpServerv4Reservation -ScopeId 10.1.10.0 -IPAddress 10.1.10.101 -ClientId F0-DE-F1-7A-00-5E -Name PC01
# PC01
ipconfig /renew
Get-AppLockerFileInformation -Path C:\\Apps\\FotoSketcher.exe | New-AppLockerPolicy -RuleType Publisher,Hash -User SKILLS\\Marketing -Xml > C:\\foto.xml
Test-AppLockerPolicy -XmlPolicy C:\\foto.xml -Path C:\\Apps\\FotoSketcher.exe -User SKILLS\\Marketing
gpupdate /force
Get-AppLockerPolicy -Effective -Xml`,
verify:['Get-DhcpServerv4Reservation -ScopeId 10.1.10.0','Get-AppLockerPolicy -Effective -Xml'],
vm:[
['GPO Racunalniki',['Group Policy Management → GPO Racunalniki na OU Racunalniki → Details → GPO Status: User configuration settings disabled.','Computer Configuration → Policies → Windows Settings → Security Settings → System Services → Application Identity: Automatic.','… → Application Control Policies → AppLocker → Executable Rules → Create Default Rules (tri pravila).','AppLocker → desni klik → Import Policy: C:\\foto.xml. Uvoz zamenja vsa pravila, zato privzeta ustvari po njem.','AppLocker → Properties → Executable rules: Configured, Enforce rules.']],
['Odjemalec PC01',['gpupdate /force in ponovni zagon.','Prijavi se kot navaden uporabnik in zaženi program iz Prenosov: mora biti blokiran.','Prijavi se kot član skupine Marketing: FotoSketcher se zažene tudi iz druge mape.']]],
steps:[
...S24('1 DHCP',
[P('DC01'),'Ustvari obseg Racunalniki: 10.1.10.101–10.1.10.120 /24, najem 3 dni.','Add-DhcpServerv4Scope -Name Racunalniki -StartRange 10.1.10.101 -EndRange 10.1.10.120 -SubnetMask 255.255.255.0 -LeaseDuration 3.00:00:00'],
[P('DC01'),'Obsegu 10.1.10.0 nastavi prehod 10.1.10.1, DNS 10.1.40.10 in domeno skills.local.','Set-DhcpServerv4OptionValue -ScopeId 10.1.10.0 -Router 10.1.10.1 -DnsServer 10.1.40.10 -DnsDomain skills.local'],
[P('DC01'),'V obsegu 10.1.10.0 rezerviraj 10.1.10.101 za PC01 (MAC F0-DE-F1-7A-00-5E).','Add-DhcpServerv4Reservation -ScopeId 10.1.10.0 -IPAddress 10.1.10.101 -ClientId F0-DE-F1-7A-00-5E -Name PC01'],
[P('PC01'),'Obnovi najem DHCP.','ipconfig /renew'],
[P('DC01'),'Prikaži rezervacije v obsegu 10.1.10.0.','Get-DhcpServerv4Reservation -ScopeId 10.1.10.0']),
...S24('2 AppLocker',
[P('PC01'),'Za program C:\\Apps\\FotoSketcher.exe naredi pravilo za skupino SKILLS\\Marketing: po izdajatelju, če programa ni podpisal nihče, pa po zgostitvi (hash). V obliki XML ga shrani v C:\\foto.xml.','Get-AppLockerFileInformation -Path C:\\Apps\\FotoSketcher.exe | New-AppLockerPolicy -RuleType Publisher,Hash -User SKILLS\\Marketing -Xml > C:\\foto.xml'],
[P('PC01'),'Preveri, ali politika C:\\foto.xml skupini SKILLS\\Marketing dovoli zagon C:\\Apps\\FotoSketcher.exe.','Test-AppLockerPolicy -XmlPolicy C:\\foto.xml -Path C:\\Apps\\FotoSketcher.exe -User SKILLS\\Marketing'],
[PF('AppLocker › Executable Rules › Everyone › Path'),'Vsem dovoli zagon iz mape Program Files (spremenljivka AppLocker, vse v mapi).','%PROGRAMFILES%\\*',null,'txt'],
[PF('AppLocker › Executable Rules › Everyone › Path'),'Vsem dovoli zagon iz mape Windows (spremenljivka AppLocker, vse v mapi).','%WINDIR%\\*',null,'txt'],
[PF('AppLocker › Executable Rules › BUILTIN\\Administrators › Path'),'Skrbnikom dovoli zagon od koderkoli.','*',null,'txt'],
[PF('System Services › Application Identity'),'Storitev, ki uveljavlja pravila, naj se zažene samodejno (način zagona).','Automatic',null,'txt'],
[P('PC01'),'Takoj uveljavi vse pravilnike znova.','gpupdate /force'],
[P('PC01'),'Prikaži politiko AppLocker, ki res velja na računalniku, v obliki XML.','Get-AppLockerPolicy -Effective -Xml'])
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
