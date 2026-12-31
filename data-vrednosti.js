/* Tabela »Naslovi in vrednosti« ob terminalu za vaje Windows in Linux (prikaže naslovi.js).
   VREDNOSTI = {id vaje: {d:[naprave], v:[[oznaka, vrednost]], s:{sekcija:[[oznaka, vrednost]]}}}; v = velja za vso vajo, s = samo v tej sekciji (vaje s sekcijami).
   Samo podatki, ki jih imaš tudi na tekmovanju (naslovi, imena, poti, vrata, računi) – nikoli celi ukazi ali vrednosti, ki jih je treba izračunati.
   VR_NAPRAVE = naslovi naprav. Test: test/naslovi.test.js (vsak naslov iz ukazov je v tabeli, vsaka vrednost je v vaji). */
window.VR_NAPRAVE={'WIN-AD01':'10.1.40.10','WIN-AD02':'10.1.40.11','WIN-ROOTCA':'10.1.40.12','WIN-SUBCA':'10.1.40.13','WIN-CRLCA':'10.1.40.14','DC01':'10.1.40.10','DC02':'10.1.40.11','ROOTCA':'10.1.40.12','SUBCA':'10.1.40.13','CRLCA':'10.1.40.14',
 'FS01':'10.1.40.15','PC01':'10.1.10.101',
 'lin-node1':'10.1.40.111','lin-node2':'10.1.40.112','lin-db01':'192.168.50.11','lin-zbx01':'192.168.50.12','lin-proxy01':'192.168.50.21','lab-client':'192.168.50.100'};
window.VREDNOSTI={
/* ---------- Windows, naloga 2024 ---------- */
'w24-ad':{d:['WIN-AD01','WIN-AD02','WIN-CRLCA'],v:[['Domena','creditbank.local'],['NetBIOS','CREDITBANK']],s:{
 '1 AD':[['Dnevnik Security','4 GB'],['Deljeni mapi','SYSVOL, NETLOGON']],
 '2 DNS':[['Obratna cona','10.1.30.0/24'],['Obratna cona','10.1.40.0/24'],['Obratna cona','10.1.50.0/24'],['Javna cona','creditbank.com'],['Splet PKI','pki.creditbank.com'],['Teče na','WIN-CRLCA'],['Zapis SRV','_ldap._tcp.dc._msdcs']],
 '4 WIN-AD02':[['DNS na WIN-AD01','10.1.40.10'],['DNS na WIN-AD02','10.1.40.11']],
 '5 GPO':[['Poročilo','C:\\r.html']]}},
'w24-pki':{d:['WIN-AD01','WIN-ROOTCA','WIN-SUBCA','WIN-CRLCA'],v:[['Splet PKI','pki.creditbank.com']],s:{
 '9 CRLCA':[['Mapa CRL','C:\\CRL'],['Navidezna mapa','crl'],['Datoteka IIS','C:\\SloSkills\\web.config']],
 '7 ROOTCA':[['Ime CA','CREDITBANK-ROOT-CA'],['Veljavnost izdanih','5 let'],['Objava CRL','6 mesecev'],['Delta CRL','izklopljen'],['CRL in certifikat','root.crl, root.crt'],['Izvoz za AD','C:\\root.cer'],['Storitev CA','certsvc']],
 '8 SUBCA':[['Ime CA','CREDITBANK-ENTERPRISE-CA'],['Predloga','C:\\SloSkills\\CAPolicy.inf'],['Izdani certifikat','C:\\subca.cer'],['Objava CRL','1 teden'],['Delta CRL','1 dan'],['CRL in delta','sub.crl, subdelta.crl'],['Certifikat','sub.crt'],['Deljenje CRL','CRL na WIN-CRLCA'],['Storitev CA','certsvc']],
 '10 Certifikati':[['Ime v certifikatu','pki.creditbank.com'],['Odjemalec','WIN-W11CL']]}},
/* ---------- Windows ---------- */
'w-base':{d:['DC01','DC02','ROOTCA','SUBCA','CRLCA'],v:[['Vmesnik','Ethernet0'],['Naslov DC01','10.1.40.10/24'],['Prehod','10.1.40.1'],['DNS','10.1.40.10, 10.1.40.11'],['Časovni pas','Central Europe Standard Time'],['Dnevnik Security','4 GB']]},
'w-adds':{d:['DC01','DC02'],v:[['Domena','skills.local'],['NetBIOS','SKILLS'],['Vloga','AD-Domain-Services'],['Koš AD','Recycle Bin Feature']]},
'w-objects':{d:['DC01'],v:[['Domena','DC=skills,DC=local'],['Glavni OU','SKILLS'],['Pod SKILLS','Servers, Users, Groups, Computers'],['Pod Servers','Linux'],['Uporabnik','Janez Novak'],['Prijavno ime','janez.novak'],['Skupina','PKI - Web servers'],['Skrbnik domene','adm.jnovak']]},
'w-dns':{d:['DC01','DC02'],v:[['Cona','skills.local'],['Obratna cona','10.1.40.0/24'],['Aging','7 + 7 dni'],['Scavenging','7 dni'],['www','10.1.40.20'],['pki','crlca.skills.local'],['Posredovalnik','8.8.8.8']]},
'w-dhcp':{d:['DC01','DC02'],v:[['Strežnik','dc01.skills.local'],['Partner','dc02.skills.local'],['Območje','Odjemalci'],['Omrežje','10.1.40.0/24'],['Od','10.1.40.100'],['Do','10.1.40.200'],['Najem','14 dni'],['Prehod','10.1.40.1'],['DNS','10.1.40.10, 10.1.40.11'],['Domena','skills.local'],['Failover','DC01-DC02, 50 %'],['Skrivnost','Skills@2027'],['Odjemalec','PAW-TIER0']]},
'w-gpo':{d:['DC01'],v:[['Domena','skills.local'],['Najdaljša starost gesla','180 dni'],['Najkrajše geslo','12 znakov'],['Najkrajša starost','1 dan'],['Ime GPO','Firewall - Computers'],['OU','Computers pod SKILLS'],['Odjemalec','PAW-TIER0']]},
'w-rdp':{d:['DC01'],v:[['Ključ registra','…\\Control\\Terminal Server'],['Za NLA še','…\\WinStations\\RDP-Tcp'],['Dovoli RDP','fDenyTSConnections'],['Zahtevaj NLA','UserAuthentication'],['Skupina pravil','Remote Desktop'],['Profili','Domain, Public, Private'],['Disk za kopijo','E:']]},
'w-rootca':{d:['ROOTCA','DC01'],v:[['Ime CA','SKILLS-ROOT-CA'],['Vrsta','Standalone Root CA'],['Ključ','4096, SHA256'],['Veljavnost CA','12 let'],['Izdani certifikati','5 let'],['Objava CRL','6 mesecev'],['Certifikat','ROOTCA_SKILLS-ROOT-CA.crt'],['Storitev CA','certsvc']]},
'w-subca':{d:['SUBCA','CRLCA','ROOTCA'],v:[['Ime CA','SKILLS-ENTERPRISE-CA'],['Vrsta','Enterprise Subordinate CA'],['Ključ','4096, SHA256'],['Zahtevek','C:\\SUBCA.req'],['ID zahtevka','2'],['Certifikat','C:\\SUBCA.crt'],['Predloga','SkillsWeb'],['Mapa CRL','C:\\CRL'],['Spletno mesto','Default Web Site'],['Pravica Change','SKILLS\\Cert Publishers'],['Storitev CA','certsvc']]},
'w-share':{d:['DC01','DC02'],v:[['Mapa','C:\\Shares\\Public'],['Ime deljenja','Public'],['Samo branje','SKILLS\\Domain Users'],['Koren DFS','\\\\skills.local\\Public'],['Cilj DFS','\\\\DC01\\Public']]},
'w-diag':{d:['DC01','DC02'],v:[['Domena','skills.local'],['Vrata LDAP','389'],['Odjemalec','PAW-TIER0']]},
/* ---------- Linux, naloga 2024 ---------- */
'l24-repo':{d:['lin-node1','lin-node2'],v:[['Pogon z ISO','/dev/sr0'],['Mapa','/mnt/ISO'],['Datotečni sistem','iso9660'],['Izdaja','trixie main'],['Spletni vir','http://deb.debian.org/debian'],['Paket za preizkus','tree']]},
'l24-dns':{d:['lin-node2'],v:[['Povezava','Wired connection 1'],['Prvi DNS','10.1.40.10'],['Drugi DNS','10.1.40.11'],['Domena','creditbank.local']]},
'l24-rsyslog':{d:['lin-node1','lin-node2'],v:[['Strežnik','10.1.40.111'],['Vrata','514, UDP in TCP'],['Na strežniku','10-remote.conf'],['Na odjemalcu','50-remote.conf'],['Tabela nftables','inet filter'],['Verigi','input, output'],['Shranjena pravila','/etc/nftables.conf'],['Testno sporočilo','test iz node2']]},
'l24-dhcp':{d:['lin-node2'],v:[['Vmesnik','ens192'],['Od','10.1.50.50'],['Do','10.1.50.100'],['Zakup','14 dni'],['Prehod','10.1.50.1'],['DNS','10.1.40.10, 10.1.40.11'],['Domena','creditbank.local'],['Konfiguracija','/etc/dnsmasq.conf'],['Program','/usr/sbin/dnsmasq'],['Storitev','dnsmasq-dhcp'],['Vrata','UDP 67']]},
'l24-vault':{d:['lin-node2'],v:[['ISO 3rd_party','/dev/sr1'],['Priklop','/mnt/3rd'],['Uporabnik','service_vault'],['Mapa','/var/vault'],['Arhiv slike','vaultwarden.tar'],['Slika','docker.io/vaultwarden/server:latest'],['Nova oznaka','vaultwarden:latest'],['Zabojnik','vaultwarden'],['Vrata','8080 → 80'],['Zvezek','vw-data → /data'],['Uporabniške enote','~/.config/systemd/user'],['Shranjena pravila','/etc/nftables.conf']]},
'l24-lamp':{d:['lin-node2'],v:[['Baza','todo_db'],['Tabela','todo_table'],['Uporabnik','service_mysql'],['Dostop','localhost'],['Geslo','Skills@2027'],['Stolpec','ime_stranke VARCHAR(100)'],['Stolpec','st_zaposlenih SMALLINT'],['Stolpec','letni_dobicek_stranke INT'],['Stolpec','letni_stroski_stranke INT'],['Stran','todo_list.php'],['Spletna mapa','/var/www/html']]},
'l24-ad':{d:['lin-node1','DC01'],v:[['Domena','creditbank.local'],['Skrbnik domene','Administrator'],['Lokalni skrbnik','credit_admin'],['Skupina s sudo','lin_sudo_users'],['Navadna skupina','lin_normal_users'],['V sudo','nik_adm, katja_adm'],['V navadni','nik, katja, jan'],['Geslo','Skills@2027']]},
'l24-zabbix':{d:['lin-node1'],v:[],s:{
 'a) ISO':[['Drugi pogon','/dev/sr1'],['Priklop','/mnt/3rd'],['Datotečni sistem','iso9660']],
 'b) Podman':[['Paketi','podman, snmpd, snmp']],
 'c) Slike':[['Arhivi z','/mnt/3rd'],['Kopiraj v','/var/zabbix'],['Baza','mysql.tar'],['Java gateway','zabbix-java-gateway.tar'],['Strežnik','zabbix-server-mysql.tar'],['Splet','zabbix-web-nginx-mysql.tar'],['Oznaka baze','mysql:8.4'],['Nove oznake','localhost/…:latest']],
 'd) Omrežje':[['Ime','zabbix-net'],['Podomrežje','172.20.0.0/16'],['Zabojniki','172.20.240.0/20'],['Prehod','172.20.0.1']],
 'e) Zabojniki':[['Omrežje','zabbix-net'],['Zabojnik baze','zabbix-db'],['Zabojnik Java','zabbix-java-gateway'],['Zabojnik strežnika','zabbix-server'],['Zabojnik spleta','zabbix-web'],['Baza','zabbix'],['Uporabnik baze','zabbix'],['Njegovo geslo','Zabbix@2027'],['Geslo root','Root@2027'],['Podatki baze','/var/zabbix/mysql84']],
 'f) Preverjanje':[['Baza','zabbix'],['Geslo root','Root@2027'],['Tabeli','users, images'],['Spletni vmesnik','127.0.0.1:8080']],
 'g) SNMP':[['Datoteka','/etc/snmp/snmpd.conf'],['Kopija','snmpd.conf.before-task3'],['Vrata','UDP 161'],['Skupnost','creditbank'],['Varnostno ime','readonly'],['Skupina','readonly'],['Pogled','all'],['Ime sistema (OID)','1.3.6.1.2.1.1.5.0'],['Diski (OID)','1.3.6.1.2.1.25.2.3.1.1'],['Strežnik','10.1.40.111']],
 'g) Gostitelj':[['Gostitelj','lin-node1'],['Naslov','10.1.40.111'],['Skupina','Linux servers'],['Skupnost','creditbank'],['Predloga','Linux by SNMP']]}},
/* ---------- Linux ---------- */
'l-net':{d:['lin-db01','lin-zbx01','lin-proxy01','lab-client'],v:[['Vmesnik','ens192'],['Naslov','192.168.50.11/24'],['Prehod','192.168.50.1'],['DNS','192.168.50.21'],['Polno ime','lin-db01.lab.local'],['Časovni pas','Europe/Ljubljana']]},
'l-apt':{d:[],v:[['Pogon CD','/dev/sr0'],['Priklop','/mnt/iso'],['Datoteka ISO','/root/debian-13.iso'],['Datotečni sistem','iso9660'],['Izdaja','trixie main'],['Paket','vim']]},
'l-ssh':{d:['lin-db01','lab-client'],v:[['Uporabnik','admin'],['Skupina','sudo'],['Vrsta ključa','ed25519'],['Strežnik','192.168.50.11'],['Polno ime','lin-db01.lab.local'],['Datoteka','/etc/ssh/sshd_config']]},
'l-bind':{d:['lin-proxy01','lin-db01','lin-zbx01','lab-client'],v:[['Cona','lab.local'],['Datoteka cone','/etc/bind/db.lab.local'],['Obratna cona za','192.168.50.0/24'],['Imenski strežnik','lin-proxy01.lab.local'],['zabbix','lin-zbx01'],['Posredovalnik','8.8.8.8']]},
'l-db':{d:['lin-db01','lin-zbx01'],v:[['Baza','zabbix'],['Nabor znakov','utf8mb4'],['Primerjava','utf8mb4_bin'],['Uporabnik','zabbix'],['Povezuje se z','192.168.50.12'],['Geslo','Skills@2027'],['Izvoz','/root/zabbix.sql']]},
'l-docker':{d:['lin-zbx01','lin-db01'],v:[['Arhiv slike','/mnt/iso/zabbix-server-mysql.tar'],['Omrežje','zabbix-net'],['Podomrežje','172.20.0.0/16'],['Zabojniki','172.20.240.0/20'],['Zabojnik','zabbix-server'],['Baza na','192.168.50.11'],['Uporabnik','zabbix'],['Geslo','Skills@2027'],['Strežnik za agenta','192.168.50.12']]},
'l-proxy':{d:['lin-proxy01','lin-zbx01','lab-client'],v:[['Omrežje','192.168.50.0/24'],['Ime ACL','lab'],['ACL za prepoved','blok'],['Prepovedana domena','.facebook.com'],['Proxy','192.168.50.21:3128'],['Zabbix','192.168.50.12:80'],['Stran nginx','sites-available/zabbix']]},
'l-rsyslog':{d:['lin-zbx01','lin-db01'],v:[['Strežnik','192.168.50.12'],['Vrata','514, UDP in TCP'],['Na odjemalcu','90-remote.conf'],['Testno sporočilo','Test iz lin-db01']]},
'l-fw':{d:['lin-db01','lin-zbx01'],v:[['SSH','22/tcp'],['MySQL','3306/tcp'],['MySQL samo z','192.168.50.12']]},
'l-web':{d:['lin-proxy01'],v:[['Ime (CN)','www.lab.local'],['Veljavnost','365 dni'],['Ključ','RSA 2048'],['Datoteka ključa','/etc/ssl/private/www.key'],['Certifikat','/etc/ssl/certs/www.crt'],['Stran','default-ssl']]},
'l-storage':{d:['lin-db01'],v:[['Diska','/dev/sdb, /dev/sdc'],['RAID 1','/dev/md0'],['Skupina (VG)','vg_data'],['Nosilec (LV)','lv_data'],['Velikost','5G, nato +1G'],['Datotečni sistem','ext4'],['Priklop','/data']]},
'l-share':{d:['lin-db01','lin-zbx01','lab-client'],v:[['Izvoz NFS','/srv/nfs'],['Dovoljeno omrežje','192.168.50.0/24'],['Priklop','/mnt/nfs'],['Uporabnik','admin'],['Cilj rsync','192.168.50.12'],['Mapa na cilju','/backup/lin-db01/etc/'],['Zrcaljenje','/data/ → /backup/data/'],['Vsak dan ob','2:00']]},
'l-tftp':{d:['lin-db01','lab-client'],v:[['Mapa','/srv/tftp'],['Vrata','UDP 69'],['Lastnik','tftp'],['Dovoljeno omrežje','192.168.50.0/24'],['Strežnik','192.168.50.11'],['Preizkus','test.txt'],['Konfiguracija stikala','DSW-01.cfg']]},
'l-ad':{d:['DC01'],v:[['Domena','skills.local'],['Skrbnik domene','Administrator'],['Skupina s sudo','lin_sudo_users'],['Navadna skupina','lin_normal_users'],['Uporabnik','janez.novak']]},
'l-diag':{d:['lin-db01'],v:[['Storitev baze','mariadb'],['Storitev za čas','chrony']]},
/* ---------- Naloga 2022 ---------- */
'w22-ad':{d:['DC01'],v:[],s:{
 '1 Stroga gesla':[['Skupina','Skrbniki'],['Politika','PSO-Skrbniki'],['Prednost','10'],['Najmanj znakov','12'],['Veljavnost','120 dni'],['Zaklep po','5'],['Števec se ponastavi po','30 minutah'],['Uporabnik','adm.jnovak']],
 '2 Lokacije':[['Privzeta lokacija','Default-First-Site-Name'],['Centrala','LJUBLJANA'],['Podružnica','MARIBOR'],['Strežniki LJUBLJANA','10.1.40.0/24'],['Uporabniki LJUBLJANA','10.1.10.0/24'],['Strežniki MARIBOR','10.2.40.0/24'],['Uporabniki MARIBOR','10.2.10.0/24'],['Povezava','DEFAULTIPSITELINK'],['Replikacija','15 minut']]}},
'w22-fs':{d:['FS01'],v:[['Domena','skills.local'],['Podatki','E:\\corp_data']],s:{
 '1 DFS in pravice':[['Mapa korena','C:\\DFSRoots\\DFS'],['Koren DFS','\\\\skills.local\\DFS'],['Cilj korena','\\\\FS01\\DFS'],['Deljenje','corp_data'],['Vsi zaposleni','SKILLS\\Zaposleni'],['Mapa v DFS','\\\\skills.local\\DFS\\corp_data'],['Cilj mape','\\\\FS01\\corp_data'],['Mapa oddelka','E:\\corp_data\\Marketing'],['Skupina oddelka','SKILLS\\Marketing']],
 '2 Kvota':[['Strežnik SMTP','smtp.skills.local'],['Skrbnik','skrbnik@skills.local'],['Dejanje','$obvestilo'],['Prag','$meja'],['Predloga kvote','5 GB Limit']],
 '3 Vrste datotek':[['Skupina datotek','Audio and Video Files'],['Skupina datotek','Executable Files'],['Dejanje','$obvestilo']]}},
'w22-klient':{d:['DC01','PC01'],v:[['Domena','skills.local']],s:{
 '1 DHCP':[['Obseg','Racunalniki'],['Omrežje','10.1.10.0/24'],['Od','10.1.10.101'],['Do','10.1.10.120'],['Najem','3 dni'],['Prehod','10.1.10.1'],['DNS','10.1.40.10'],['MAC računalnika PC01','F0-DE-F1-7A-00-5E']],
 '2 AppLocker':[['Program','C:\\Apps\\FotoSketcher.exe'],['Skupina','SKILLS\\Marketing'],['Datoteka s pravilom','C:\\foto.xml']]}},
'l22-proxy':{d:['lin-proxy01','lin-db01','lab-client'],v:[],s:{
 'Splet (lin-db01)':[['Vrata Apache','8080'],['Stran','splet'],['Dostop samo z','192.168.50.21']],
 'HAProxy':[['Certifikat','/etc/ssl/certs/splet.crt'],['Ključ','/etc/ssl/private/splet.key'],['Skupna datoteka','/etc/haproxy/splet.pem'],['Sprejemni del','splet'],['Skupina strežnikov','strezniki'],['Strežnik web1','192.168.50.11:8080']],
 'Odjemalec':[['Certifikat overitelja','ca.crt'],['Mapa','/usr/local/share/ca-certificates/'],['HAProxy','192.168.50.21']]}},
'l22-ftp':{d:['lin-db01','lin-proxy01','lab-client'],v:[['Številka uporabnika (UID)','2001']],s:{
 'NFS (lin-db01)':[['Mapa','/srv/ftp'],['Dostop samo z','192.168.50.21']],
 'FTP (lin-proxy01)':[['Uporabnik','ftpuser'],['Mapa na strežniku','192.168.50.11:/srv/ftp'],['Priklop','/home/ftpuser'],['Pasivna vrata','40000'],['Pasivna vrata do','40100']],
 'Preizkus':[['Strežnik FTP','192.168.50.21'],['Uporabnik','ftpuser'],['Datoteka','pogodba.txt']]}},
'l22-vpn':{d:['lin-proxy01'],v:[['Omrežje VPN','10.8.0.0/24']],s:{
 'Certifikati':[['Mapa overitelja','/etc/openvpn/easy-rsa'],['Ime strežnika','server'],['Odjemalec','agent1'],['Mapa strežnika','/etc/openvpn/server/'],['Skupni ključ','ta.key']],
 'Strežnik':[['Vrata','1194'],['Omrežje podjetja','192.168.50.0/24'],['DNS za odjemalce','10.8.0.1'],['Maska /24','255.255.255.0'],['Datoteka','server.conf'],['Preverjanje živosti','10'],['Prekinitev po','120']],
 'Preizkus':[['Vmesnik VPN','tun0']]}},
'l22-dns':{d:['lin-proxy01','lab-client'],v:[['Domena AD','skills.local'],['Javna domena','podjetje.si']],s:{
 'Notranji pogled':[['Seznam in pogled','notranji'],['Domače','127.0.0.0/8'],['Strežniki','192.168.50.0/24'],['VPN','10.8.0.0/24'],['Domenski krmilnik','10.1.40.10'],['Datoteka cone','stub.skills.local']],
 'Zunanji pogled':[['Pogled','zunanji'],['Datoteka cone','/etc/bind/db.podjetje.si'],['www in vpn','198.51.100.21']],
 'Preizkus':[['Strežnik DNS','192.168.50.21'],['Iskano ime','dc01.skills.local']]}}};
