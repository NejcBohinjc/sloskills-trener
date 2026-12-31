/* Modul B – Linux (Debian 13 "trixie", lab.local, 192.168.50.0/24). [poziv, naloga, odgovor(i), namig, način] */
(function(){
const H=h=>'root@'+h+':~#';
const F=f=>f+' ›';
const V='service_vault@lin-node2:~$';
// naloga Linux 3 (Zabbix): S24 = sekcija po črki s pole, ZB = polje v spletnem vmesniku, ostalo = enakovredni zapisi istega ukaza
const N1=H('lin-node1'),SN=F('/etc/snmp/snmpd.conf'),ZB=p=>F('Zabbix › Create host › '+p);
const S24=(k,...L)=>L.map(s=>{s.k=k;return s});
const perm=L=>L.length<2?L:L.flatMap((x,i)=>perm([...L.slice(0,i),...L.slice(i+1)]).map(r=>x+' '+r));
const slike=x=>[`localhost/${x}:latest`,`localhost/${x}`,`${x}:latest`,x]; // podman kratko ime najprej poišče med lokalnimi slikami
const zagon=(x,o)=>slike(x).flatMap(i=>['--restart always','--restart=always'].map(r=>`podman run -d ${o} ${r} ${i}`));
const rootDb=q=>['-uroot','-u root'].map(u=>`podman exec zabbix-db mysql ${u} -p'Root@2027'${q}`);
const snmp=(c,oid)=>['-v2c','-v 2c'].flatMap(v=>[oid,'.'+oid].map(o=>`${c} ${v} -c 'creditbank' 10.1.40.111 ${o}`));
window.TRACKS=window.TRACKS||[];
window.TRACKS.push({id:'lin',name:'Linux (Debian 13)',mode:'sh',labs:[

/* ---------- Naloga 2024 (Linux): lin-node1 10.1.40.111, lin-node2 10.1.40.112, domena creditbank.local – po zapiskih iz šole ---------- */
{id:'l24-repo',title:'2024 · Repozitorij iz ISO',dev:['lin-node1 .111','lin-node2 .112'],
theory:['Naloga omenja CentOS (dnf, .repo), v šoli je Debian 13 (trixie): apt in /etc/apt/sources.list. Enako na obeh vozliščih.','ISO (debian-13.8.0-amd64-DVD-1.iso) v ESXi: Edit VM → CD/DVD Drive 1 → Datastore ISO file, obkljukaj Connect in Connect at power on. V VM-ju je /dev/sr0.','fstab vrstica mora biti v ENI vrstici (6 polj), sicer »parse error at line N«.','URI ima tri poševnice: file:///mnt/ISO (file://mnt/ISO da »Invalid URI«).','[trusted=yes] je bližnjica – NI ZA SLOSKILLS (DVD je podpisan, preveri brez).','lin-node2: zakomentiraj tudi ostanek namestitve »deb cdrom:[Debian …]«. Brez sudo uporabi su - (geslo roota).'],
ref:`mkdir -p /mnt/ISO
# /etc/fstab
/dev/sr0 /mnt/ISO iso9660 defaults,ro,nofail 0 0
systemctl daemon-reload
mount -a
findmnt /mnt/ISO
# /etc/apt/sources.list – spletne vire zakomentiraj, dodaj ISO
deb file:///mnt/ISO trixie main
apt update
apt-cache policy tree`,
verify:['findmnt /mnt/ISO','apt-cache policy tree'],
steps:[
[H('lin-node1'),'Ustvari mapo /mnt/ISO.','mkdir -p /mnt/ISO'],
[F('/etc/fstab'),'Trajno priklopi /dev/sr0 na /mnt/ISO (iso9660, samo branje, brez ustavitve zagona, če ISO manjka).','/dev/sr0 /mnt/ISO iso9660 defaults,ro,nofail 0 0','Vse v eni vrstici: naprava, mapa, tip, možnosti, dump 0, pass 0.','txt'],
[H('lin-node1'),'Ponovno naloži systemd enote po spremembi fstab.','systemctl daemon-reload'],
[H('lin-node1'),'Priklopi vse iz fstab.','mount -a'],
[H('lin-node1'),'Preveri priklop /mnt/ISO.','findmnt /mnt/ISO'],
[F('/etc/apt/sources.list'),'Zakomentiraj spletni vir deb http://deb.debian.org/debian trixie main.','# deb http://deb.debian.org/debian trixie main','Pred vrstico dodaj #.','txt'],
[F('/etc/apt/sources.list'),'Dodaj repozitorij iz /mnt/ISO za trixie main.',['deb file:///mnt/ISO trixie main','deb [trusted=yes] file:///mnt/ISO trixie main'],'Tri poševnice: file:// + /mnt/ISO.','txt'],
[H('lin-node1'),'Osveži seznam paketov.','apt update'],
[H('lin-node1'),'Preveri, iz katerega vira bi se namestil paket tree.','apt-cache policy tree'],
[H('lin-node1'),'Namesti tree (iz ISO).',['apt install -y tree','apt install tree -y']]
]},

{id:'l24-dns',title:'2024 · DNS na lin-node2 (nmcli)',dev:['lin-node2 .112'],
theory:['lin-node2 je grafični (NetworkManager): DNS nastaviš z nmcli na povezavi, nato povezavo ponovno vklopiš – brez tega se ne uporabi.','Če nslookup prek DC dela, ping creditbank.local pa ne (»Name or service not known«): v /etc/nsswitch.conf je za .local mDNS – vrstica mora biti hosts: files dns.','google.com prek DC ne gre (DC nima posredovalnika) – za nalogo ni pomembno.'],
ref:`nmcli con show
nmcli con mod "Wired connection 1" ipv4.dns "10.1.40.10 10.1.40.11"
nmcli con up "Wired connection 1"
# /etc/nsswitch.conf
hosts: files dns
getent hosts creditbank.local
nslookup creditbank.local 10.1.40.10`,
verify:['getent hosts creditbank.local','nslookup creditbank.local 10.1.40.10'],
steps:[
[H('lin-node2'),'Prikaži povezave NetworkManagerja.','nmcli con show'],
[H('lin-node2'),'Na povezavi »Wired connection 1« nastavi DNS strežnika 10.1.40.10 in 10.1.40.11.','nmcli con mod "Wired connection 1" ipv4.dns "10.1.40.10 10.1.40.11"'],
[H('lin-node2'),'Ponovno vklopi povezavo, da se DNS uporabi.','nmcli con up "Wired connection 1"'],
[F('/etc/nsswitch.conf'),'Imena razrešuj iz /etc/hosts in DNS (brez mDNS).','hosts: files dns',null,'txt'],
[H('lin-node2'),'Preveri razreševanje creditbank.local prek sistema.','getent hosts creditbank.local'],
[H('lin-node2'),'Vprašaj DC 10.1.40.10 za creditbank.local.','nslookup creditbank.local 10.1.40.10']
]},

{id:'l24-rsyslog',title:'2024 · Centralni rsyslog',dev:['lin-node1 .111 (strežnik)','lin-node2 .112 (odjemalec)'],
theory:['lin-node1 sprejema dnevnike po TCP in UDP na 514, lin-node2 pošilja vse (*.*) na 10.1.40.111: @ = UDP, @@ = TCP.','Naloga omenja firewalld (CentOS) – na Debianu ga ni, uporabi nftables (ufw ni na ISO).','Če node1 še ne posluša, rsyslog na node2 javi »cannot connect to …:514«.','Ime v dnevniku: hostnamectl set-hostname lin-node1 in v /etc/hosts zamenjaj »debian« v vrstici 127.0.1.1.'],
ref:`# lin-node1
apt install rsyslog
systemctl enable --now rsyslog
# /etc/rsyslog.d/10-remote.conf
module(load="imudp")
input(type="imudp" port="514")
module(load="imtcp")
input(type="imtcp" port="514")
rsyslogd -N1
systemctl restart rsyslog
ss -tulnp | grep 514
apt install nftables
systemctl enable --now nftables
nft add table inet filter
nft add chain inet filter input '{ type filter hook input priority 0 ; policy accept ; }'
nft add rule inet filter input tcp dport 514 accept
nft add rule inet filter input udp dport 514 accept
nft list ruleset > /etc/nftables.conf
# lin-node2 /etc/rsyslog.d/50-remote.conf
*.* @10.1.40.111:514
*.* @@10.1.40.111:514
nft add chain inet filter output '{ type filter hook output priority 0 ; policy accept ; }'
nft add rule inet filter output tcp dport 514 accept
nft add rule inet filter output udp dport 514 accept
logger "test iz node2"
grep "test iz node2" /var/log/syslog`,
verify:['ss -tulnp | grep 514','grep "test iz node2" /var/log/syslog'],
steps:[
[H('lin-node1'),'Namesti rsyslog.',['apt install rsyslog','apt install -y rsyslog']],
[H('lin-node1'),'Omogoči in takoj zaženi rsyslog.','systemctl enable --now rsyslog'],
[F('/etc/rsyslog.d/10-remote.conf'),'Naloži modul za UDP sprejem.','module(load="imudp")',null,'txt'],
[F('/etc/rsyslog.d/10-remote.conf'),'Poslušaj UDP na vratih 514.','input(type="imudp" port="514")',null,'txt'],
[F('/etc/rsyslog.d/10-remote.conf'),'Naloži modul za TCP sprejem.','module(load="imtcp")',null,'txt'],
[F('/etc/rsyslog.d/10-remote.conf'),'Poslušaj TCP na vratih 514.','input(type="imtcp" port="514")',null,'txt'],
[H('lin-node1'),'Preveri sintakso konfiguracije rsyslog.','rsyslogd -N1'],
[H('lin-node1'),'Ponovno zaženi rsyslog.','systemctl restart rsyslog'],
[H('lin-node1'),'Preveri, da posluša na 514 (TCP in UDP).','ss -tulnp | grep 514'],
[H('lin-node1'),'Namesti nftables.',['apt install nftables','apt install -y nftables']],
[H('lin-node1'),'Omogoči in zaženi nftables.','systemctl enable --now nftables'],
[H('lin-node1'),'Ustvari tabelo filter (inet).','nft add table inet filter'],
[H('lin-node1'),'Ustvari verigo input (filter, hook input, prioriteta 0, privzeto accept).',"nft add chain inet filter input '{ type filter hook input priority 0 ; policy accept ; }'"],
[H('lin-node1'),'Dovoli vhodni TCP 514.','nft add rule inet filter input tcp dport 514 accept'],
[H('lin-node1'),'Dovoli vhodni UDP 514.','nft add rule inet filter input udp dport 514 accept'],
[H('lin-node1'),'Shrani pravila v /etc/nftables.conf.','nft list ruleset > /etc/nftables.conf'],
[F('/etc/rsyslog.d/50-remote.conf'),'Na lin-node2 pošiljaj vse dnevnike po UDP na 10.1.40.111:514.','*.* @10.1.40.111:514',null,'txt'],
[F('/etc/rsyslog.d/50-remote.conf'),'Pošiljaj vse dnevnike še po TCP na 10.1.40.111:514.','*.* @@10.1.40.111:514',null,'txt'],
[H('lin-node2'),'Ponovno zaženi rsyslog.','systemctl restart rsyslog'],
[H('lin-node2'),'Ustvari verigo output (filter, hook output, prioriteta 0, privzeto accept).',"nft add chain inet filter output '{ type filter hook output priority 0 ; policy accept ; }'",'Najprej enako kot na node1: namesti nftables in ustvari tabelo.'],
[H('lin-node2'),'Dovoli izhodni TCP 514.','nft add rule inet filter output tcp dport 514 accept'],
[H('lin-node2'),'Dovoli izhodni UDP 514.','nft add rule inet filter output udp dport 514 accept'],
[H('lin-node2'),'Pošlji testno sporočilo »test iz node2«.','logger "test iz node2"'],
[H('lin-node1'),'Poišči sporočilo v /var/log/syslog.','grep "test iz node2" /var/log/syslog']
]},

{id:'l24-dhcp',title:'2024 · DHCP z dnsmasq',dev:['lin-node2 .112'],
theory:['isc-dhcp-server in kea nista na Debian DVD-1, je samo dnsmasq-base (program brez storitve) – zato lasten systemd unit.','Območje »Računalniki«: 10.1.50.50–10.1.50.100, prehod 10.1.50.1, DNS obeh DC, domena creditbank.local, zakup 14 dni.','port=0 izklopi DNS del dnsmasq (samo DHCP).','ExecStart mora biti v eni vrstici (prelom da »bad command line options«). Unit preveriš s systemd-analyze verify.','Lab obseg 10.1.40.200–254 s prehodom 10.1.40.1 je samo za vajo – NI ZA SLOSKILLS.'],
ref:`apt install dnsmasq-base
# /etc/dnsmasq.conf
port=0
interface=ens192
dhcp-range=10.1.50.50,10.1.50.100,14d
dhcp-option=3,10.1.50.1
dhcp-option=6,10.1.40.10,10.1.40.11
dhcp-option=15,creditbank.local
dnsmasq -C /etc/dnsmasq.conf --test
# /etc/systemd/system/dnsmasq-dhcp.service
[Unit]
Description=dnsmasq DHCP
After=network-online.target
Wants=network-online.target
[Service]
ExecStart=/usr/sbin/dnsmasq -k -C /etc/dnsmasq.conf
Restart=on-failure
[Install]
WantedBy=multi-user.target
systemctl daemon-reload
systemctl enable --now dnsmasq-dhcp
ss -ulnp | grep :67
cat /var/lib/misc/dnsmasq.leases`,
verify:['ss -ulnp | grep :67','cat /var/lib/misc/dnsmasq.leases'],
steps:[
[H('lin-node2'),'Namesti dnsmasq-base.',['apt install dnsmasq-base','apt install -y dnsmasq-base']],
[F('/etc/dnsmasq.conf'),'Izklopi DNS del (samo DHCP).','port=0',null,'txt'],
[F('/etc/dnsmasq.conf'),'Poslušaj samo na vmesniku ens192.','interface=ens192',null,'txt'],
[F('/etc/dnsmasq.conf'),'Deli naslove 10.1.50.50–10.1.50.100 z zakupom 14 dni.','dhcp-range=10.1.50.50,10.1.50.100,14d',null,'txt'],
[F('/etc/dnsmasq.conf'),'Privzeti prehod (opcija 3) 10.1.50.1.','dhcp-option=3,10.1.50.1',null,'txt'],
[F('/etc/dnsmasq.conf'),'DNS strežnika (opcija 6) 10.1.40.10 in 10.1.40.11.','dhcp-option=6,10.1.40.10,10.1.40.11',null,'txt'],
[F('/etc/dnsmasq.conf'),'Domena (opcija 15) creditbank.local.','dhcp-option=15,creditbank.local',null,'txt'],
[H('lin-node2'),'Preveri sintakso /etc/dnsmasq.conf.','dnsmasq -C /etc/dnsmasq.conf --test'],
[F('dnsmasq-dhcp.service'),'Začni razdelek [Unit].','[Unit]',null,'txt'],
[F('dnsmasq-dhcp.service'),'Opis: dnsmasq DHCP.','Description=dnsmasq DHCP',null,'txt'],
[F('dnsmasq-dhcp.service'),'Zaženi po vzpostavitvi omrežja.','After=network-online.target',null,'txt'],
[F('dnsmasq-dhcp.service'),'Zahtevaj vzpostavljeno omrežje.','Wants=network-online.target',null,'txt'],
[F('dnsmasq-dhcp.service'),'Začni razdelek [Service].','[Service]',null,'txt'],
[F('dnsmasq-dhcp.service'),'Zaženi /usr/sbin/dnsmasq v ospredju (-k) s konfiguracijo /etc/dnsmasq.conf.','ExecStart=/usr/sbin/dnsmasq -k -C /etc/dnsmasq.conf',null,'txt'],
[F('dnsmasq-dhcp.service'),'Ob napaki ponovno zaženi.','Restart=on-failure',null,'txt'],
[F('dnsmasq-dhcp.service'),'Začni razdelek [Install].','[Install]',null,'txt'],
[F('dnsmasq-dhcp.service'),'Zaženi v običajnem večuporabniškem načinu.','WantedBy=multi-user.target',null,'txt'],
[H('lin-node2'),'Ponovno naloži systemd enote.','systemctl daemon-reload'],
[H('lin-node2'),'Omogoči in zaženi dnsmasq-dhcp.','systemctl enable --now dnsmasq-dhcp'],
[H('lin-node2'),'Preveri, da posluša na UDP 67.','ss -ulnp | grep :67'],
[H('lin-node2'),'Prikaži dodeljene naslove.','cat /var/lib/misc/dnsmasq.leases']
]},

{id:'l24-vault',title:'2024 · Vaultwarden v Podmanu',dev:['lin-node2 .112'],
theory:['Vaultwarden je slika za Podman na ISO 3rd_party (drugi CD pogon, /dev/sr1).','Podman ni na DVD-1 – na tekmovanju bo na ISO; v labu začasen spletni vir in drug vmesnik: NI ZA SLOSKILLS.','Zabojnik teče kot service_vault (rootless). systemd datoteka gre v ~/.config/systemd/user (ne »userd«).','loginctl enable-linger: uporabniški servisi tečejo tudi brez prijave. Pri su - nastavi XDG_RUNTIME_DIR.','podman generate systemd je zastarel (priporočen Quadlet), a deluje.','Če servis obvisi v activating: podman system migrate, podman rm -af, nov zagon. Prijava prek http://IP:8080 ne gre (rabi HTTPS) – dovolj je, da se stran prikaže.'],
ref:`mkdir -p /mnt/3rd
# /etc/fstab
/dev/sr1 /mnt/3rd iso9660 defaults,ro,nofail 0 0
mount -a
adduser service_vault
mkdir -p /var/vault
cp /mnt/3rd/vaultwarden.tar /var/vault/
chown service_vault /var/vault/vaultwarden.tar
loginctl enable-linger service_vault
# kot service_vault
podman load -i /var/vault/vaultwarden.tar
podman tag docker.io/vaultwarden/server:latest vaultwarden:latest
podman run -d --name vaultwarden -p 8080:80 -v vw-data:/data vaultwarden:latest
curl -I http://localhost:8080
mkdir -p ~/.config/systemd/user
cd ~/.config/systemd/user
podman generate systemd --new --name vaultwarden --files
podman rm -f vaultwarden
export XDG_RUNTIME_DIR=/run/user/$(id -u)
systemctl --user daemon-reload
systemctl --user enable --now container-vaultwarden.service
# root: požarni zid
nft add rule inet filter input tcp dport 8080 accept
nft list ruleset > /etc/nftables.conf`,
verify:['podman ps','curl -I http://localhost:8080'],
steps:[
[H('lin-node2'),'Ustvari mapo /mnt/3rd.','mkdir -p /mnt/3rd'],
[F('/etc/fstab'),'Trajno priklopi /dev/sr1 (ISO 3rd_party) na /mnt/3rd samo za branje, nofail.','/dev/sr1 /mnt/3rd iso9660 defaults,ro,nofail 0 0',null,'txt'],
[H('lin-node2'),'Priklopi vse iz fstab.','mount -a'],
[H('lin-node2'),'Ustvari uporabnika service_vault.','adduser service_vault'],
[H('lin-node2'),'Namesti Podman.',['apt install podman','apt install -y podman']],
[H('lin-node2'),'Ustvari mapo /var/vault.','mkdir -p /var/vault'],
[H('lin-node2'),'Kopiraj /mnt/3rd/vaultwarden.tar v /var/vault/.','cp /mnt/3rd/vaultwarden.tar /var/vault/'],
[H('lin-node2'),'Lastnik datoteke naj bo service_vault.','chown service_vault /var/vault/vaultwarden.tar'],
[H('lin-node2'),'Dovoli servise service_vault tudi brez prijave (linger).','loginctl enable-linger service_vault'],
[V,'Uvozi sliko iz /var/vault/vaultwarden.tar.','podman load -i /var/vault/vaultwarden.tar'],
[V,'Označi docker.io/vaultwarden/server:latest kot vaultwarden:latest.','podman tag docker.io/vaultwarden/server:latest vaultwarden:latest'],
[V,'Zaženi zabojnik vaultwarden v ozadju: vrata 8080 → 80, zvezek vw-data na /data.','podman run -d --name vaultwarden -p 8080:80 -v vw-data:/data vaultwarden:latest'],
[V,'Prikaži delujoče zabojnike.','podman ps'],
[V,'Preveri glave odgovora na http://localhost:8080.','curl -I http://localhost:8080'],
[V,'Ustvari mapo ~/.config/systemd/user.','mkdir -p ~/.config/systemd/user'],
[V,'Pojdi v to mapo.','cd ~/.config/systemd/user'],
[V,'Ustvari systemd datoteko za zabojnik vaultwarden (nov zabojnik ob zagonu, zapiši v datoteko).','podman generate systemd --new --name vaultwarden --files'],
[V,'Ugasni in odstrani zabojnik vaultwarden.','podman rm -f vaultwarden'],
[V,'Nastavi XDG_RUNTIME_DIR na /run/user/<tvoj UID>.','export XDG_RUNTIME_DIR=/run/user/$(id -u)'],
[V,'Ponovno naloži uporabniške systemd enote.','systemctl --user daemon-reload'],
[V,'Omogoči in zaženi container-vaultwarden.service.','systemctl --user enable --now container-vaultwarden.service'],
[H('lin-node2'),'Kot root dovoli vhodni TCP 8080.','nft add rule inet filter input tcp dport 8080 accept'],
[H('lin-node2'),'Shrani pravila v /etc/nftables.conf.','nft list ruleset > /etc/nftables.conf']
]},

{id:'l24-lamp',title:'2024 · Sklad LAMP (todo_list.php)',dev:['lin-node2 .112'],
theory:['Naloga omenja CentOS (httpd, mysql), na Debianu: apache2, mariadb-server, php (+ libapache2-mod-php, php-mysql).','Podatke vnese root, service_mysql dobi samo pravice (SELECT zadošča, sprejemljivo tudi ALL PRIVILEGES na todo_db.*).','Skripta /var/www/html/todo_list.php: new mysqli(…), query("SELECT * FROM todo_table"), izpis glave tabele iz fetch_fields() in vrstic iz fetch_assoc() z htmlspecialchars.','Prazna stran: tail /var/log/apache2/error.log. Če se prikaže koda PHP: manjka libapache2-mod-php ali php-mysql. Ogled: http://10.1.40.112/todo_list.php.'],
ref:`apt install apache2 mariadb-server php libapache2-mod-php php-mysql
systemctl enable --now apache2 mariadb
mariadb
CREATE USER 'service_mysql'@'localhost' IDENTIFIED BY 'Skills@2027';
CREATE DATABASE todo_db;
USE todo_db;
CREATE TABLE todo_table (ime_stranke VARCHAR(100), st_zaposlenih SMALLINT, letni_dobicek_stranke INT, letni_stroski_stranke INT);
INSERT INTO todo_table VALUES ('Podjetje A', 25, 120000, 80000), ('Podjetje B', 10, 45000, 30000);
GRANT SELECT ON todo_db.* TO 'service_mysql'@'localhost';
FLUSH PRIVILEGES;
# /var/www/html/todo_list.php
$c = new mysqli("localhost", "service_mysql", "Skills@2027", "todo_db");
$r = $c->query("SELECT * FROM todo_table");
systemctl restart apache2
curl http://localhost/todo_list.php`,
verify:['curl http://localhost/todo_list.php'],
steps:[
[H('lin-node2'),'Namesti apache2, mariadb-server, php, libapache2-mod-php in php-mysql.',['apt install apache2 mariadb-server php libapache2-mod-php php-mysql','apt install -y apache2 mariadb-server php libapache2-mod-php php-mysql']],
[H('lin-node2'),'Omogoči in zaženi apache2 in mariadb.','systemctl enable --now apache2 mariadb'],
[H('lin-node2'),'Odpri MariaDB kot root.','mariadb'],
['MariaDB [(none)]>',"Ustvari uporabnika service_mysql@localhost z geslom Skills@2027.","CREATE USER 'service_mysql'@'localhost' IDENTIFIED BY 'Skills@2027';",null,'sql'],
['MariaDB [(none)]>','Ustvari bazo todo_db.','CREATE DATABASE todo_db;',null,'sql'],
['MariaDB [(none)]>','Uporabi bazo todo_db.','USE todo_db;',null,'sql'],
['MariaDB [todo_db]>','Ustvari tabelo todo_table: ime_stranke VARCHAR(100), st_zaposlenih SMALLINT, letni_dobicek_stranke INT, letni_stroski_stranke INT.','CREATE TABLE todo_table (ime_stranke VARCHAR(100), st_zaposlenih SMALLINT, letni_dobicek_stranke INT, letni_stroski_stranke INT);',null,'sql'],
['MariaDB [todo_db]>',"Vnesi vrstici ('Podjetje A', 25, 120000, 80000) in ('Podjetje B', 10, 45000, 30000).","INSERT INTO todo_table VALUES ('Podjetje A', 25, 120000, 80000), ('Podjetje B', 10, 45000, 30000);",null,'sql'],
['MariaDB [todo_db]>','Uporabniku service_mysql@localhost dovoli branje baze todo_db.',["GRANT SELECT ON todo_db.* TO 'service_mysql'@'localhost';","GRANT ALL PRIVILEGES ON todo_db.* TO 'service_mysql'@'localhost';"],null,'sql'],
['MariaDB [todo_db]>','Osveži pravice.','FLUSH PRIVILEGES;',null,'sql'],
[F('/var/www/html/todo_list.php'),'Poveži se na localhost kot service_mysql (Skills@2027) z bazo todo_db (spremenljivka $c).','$c = new mysqli("localhost", "service_mysql", "Skills@2027", "todo_db");',null,'txt'],
[F('/var/www/html/todo_list.php'),'Preberi vse vrstice iz todo_table (spremenljivka $r).','$r = $c->query("SELECT * FROM todo_table");',null,'txt'],
[H('lin-node2'),'Ponovno zaženi apache2.','systemctl restart apache2'],
[H('lin-node2'),'Prikaži stran http://localhost/todo_list.php.','curl http://localhost/todo_list.php']
]},

{id:'l24-ad',title:'2024 · Domena AD in SSH (še ni preizkušeno)',dev:['lin-node1 .111','DC01 10.1.40.10'],
theory:['NALOGA ŠE NI KONČANA – ukazi so pripravljeni po navodilih naloge za Debian, v šoli še niso preizkušeni. Po preizkusu popravi.','Paketi CentOS → Debian: samba-common/-tools → samba-common-bin, krb5 → krb5-user, openldap-clients → ldap-utils.','Pred vključitvijo: DNS na DC (10.1.40.10, .11) – realm discover mora najti creditbank.local.','AD skupini lin_sudo_users in lin_normal_users ter uporabnike (nik_adm, katja_adm = privilegirana; nik, katja, jan = navadni) ustvariš na DC01; spodaj primer za nik_adm, ostale enako.','SSSD privzeto uporablja polna imena: nik_adm@creditbank.local, skupina lin_sudo_users@creditbank.local.'],
ref:`apt install -y sssd realmd oddjob oddjob-mkhomedir adcli samba-common-bin krb5-user ldap-utils
realm discover creditbank.local
realm join -U Administrator creditbank.local
pam-auth-update --enable mkhomedir
adduser credit_admin
usermod -aG sudo credit_admin
realm permit -g lin_sudo_users@creditbank.local lin_normal_users@creditbank.local
# /etc/sudoers.d/lin_sudo_users
%lin_sudo_users@creditbank.local ALL=(ALL:ALL) ALL
# /etc/ssh/sshd_config
PermitRootLogin no
systemctl restart ssh
id nik_adm@creditbank.local
realm list`,
verify:['realm list','id nik_adm@creditbank.local'],
steps:[
[H('lin-node1'),'Namesti sssd, realmd, oddjob, oddjob-mkhomedir, adcli, samba-common-bin, krb5-user in ldap-utils.','apt install -y sssd realmd oddjob oddjob-mkhomedir adcli samba-common-bin krb5-user ldap-utils'],
[H('lin-node1'),'Odkrij domeno creditbank.local.','realm discover creditbank.local'],
[H('lin-node1'),'Vključi lin-node1 v creditbank.local z uporabnikom Administrator.','realm join -U Administrator creditbank.local'],
[H('lin-node1'),'Ob prvi prijavi samodejno ustvari domačo mapo.','pam-auth-update --enable mkhomedir'],
[H('lin-node1'),'Ustvari lokalnega uporabnika credit_admin.','adduser credit_admin'],
[H('lin-node1'),'Dodaj credit_admin v skupino sudo.','usermod -aG sudo credit_admin'],
['[DC01] PS C:\\>','Ustvari globalno skupino lin_sudo_users.','New-ADGroup -Name lin_sudo_users -GroupScope Global',null,'ps'],
['[DC01] PS C:\\>','Ustvari globalno skupino lin_normal_users.','New-ADGroup -Name lin_normal_users -GroupScope Global',null,'ps'],
['[DC01] PS C:\\>','Ustvari omogočenega uporabnika nik_adm z geslom Skills@2027.','New-ADUser -Name nik_adm -AccountPassword (ConvertTo-SecureString "Skills@2027" -AsPlainText -Force) -Enabled $true','Enako še za katja_adm, nik, katja in jan.','ps'],
['[DC01] PS C:\\>','V lin_sudo_users dodaj nik_adm in katja_adm.','Add-ADGroupMember -Identity lin_sudo_users -Members nik_adm,katja_adm',null,'ps'],
['[DC01] PS C:\\>','V lin_normal_users dodaj nik, katja in jan.','Add-ADGroupMember -Identity lin_normal_users -Members nik,katja,jan',null,'ps'],
[H('lin-node1'),'Dovoli prijavo samo skupinama lin_sudo_users in lin_normal_users (polna imena).','realm permit -g lin_sudo_users@creditbank.local lin_normal_users@creditbank.local'],
[F('/etc/sudoers.d/lin_sudo_users'),'Skupini lin_sudo_users@creditbank.local daj polne sudo pravice.','%lin_sudo_users@creditbank.local ALL=(ALL:ALL) ALL',null,'txt'],
[F('/etc/ssh/sshd_config'),'Prepovej SSH prijavo za root.','PermitRootLogin no',null,'txt'],
[H('lin-node1'),'Ponovno zaženi SSH.','systemctl restart ssh'],
[H('lin-node1'),'Preveri, ali sistem vidi AD uporabnika nik_adm.','id nik_adm@creditbank.local'],
[H('lin-node1'),'Prikaži stanje domene.','realm list']
]},

{id:'l24-zabbix',title:'2024 · Zabbix v Podmanu in SNMP',dev:['lin-node1 .111'],
theory:['Po zapisku za nalogo Linux 3 (Zabbix na lin-node1). Zapisek še ni bil preizkušen na čistem VM-ju: imena arhivov in slik na ISO 3rd_party preveri s find in podman images.','Kje se uporablja: Zabbix nadzira strežnike in omrežno opremo (dosegljivost, obremenjenost). Štirje zabojniki: baza MySQL, Java gateway (nadzor aplikacij Java), strežnik (zbira podatke) in spletni vmesnik.','Vrstni red: ISO → Podman → slike → omrežje → MySQL → Java gateway → strežnik → splet → preverjanje → SNMP → gostitelj v vmesniku.','Gesla in skupnost v vaji so izmišljeni (Root@2027, Zabbix@2027, creditbank). Na tekmovanju vpiši vrednosti s pole, naslov pa tisti, ki ga ima tvoj VM (na poli 2024 ima lin-node1 10.1.30.11, v šoli 10.1.40.111).','Brez interneta nikoli podman pull. Če slika manjka, je na ISO. Če zabojnik že obstaja, ga zaženi s podman start IME, ne ustvarjaj ga znova.','Baza se napolni samo enkrat, na EN način: samodejno ob prvem zagonu zabbix-server ali ročno pred njim (schema.sql → images.sql → data.sql, natanko v tem vrstnem redu, iste različice kot slika). Ročni uvoz je na plonk listku.','Če zabbix-server v dnevniku javi napako 1419 (log_bin_trust_function_creators), uporabnik zabbix ne sme ustvariti prožilcev: pomaga ročni uvoz kot root. Dokumentacija Zabbix za slike MySQL na koncu ukaza dodaja še --character-set-server=utf8mb4 --collation-server=utf8mb4_bin (vaja sprejme oboje).','--restart always po ponovnem zagonu strežnika deluje samo, če je vklopljen podman-restart: systemctl enable podman-restart.service.','Koda HTTP 200 ni dovolj: na strani mora biti prijavni obrazec Zabbix, brez napake baze.','SNMP ne dela? Preveri po vrsti: ss -lunp (posluša na 161), skupnost, view .1 (sicer vidiš samo systemonly), požarni zid (UDP 161) in pot iz zabbix-net do 10.1.40.111. Na splet mora biti odprt tudi TCP 8080.'],
ref:`# a) ISO 3rd_party
lsblk -o NAME,TYPE,SIZE,MOUNTPOINT
mkdir -p /mnt/3rd
mount /dev/sr1 /mnt/3rd
findmnt /mnt/3rd
# /etc/fstab
/dev/sr1 /mnt/3rd iso9660 ro,nofail 0 0
mount -a
# b) Podman (paketi iz lokalnega ISO)
apt install podman snmpd snmp
find /mnt/3rd -type f
mkdir -p /var/zabbix
cp /mnt/3rd/*.tar /var/zabbix/
# c) slike (uvozi in označi vse štiri)
podman load -i /var/zabbix/mysql.tar
podman load -i /var/zabbix/zabbix-java-gateway.tar
podman load -i /var/zabbix/zabbix-server-mysql.tar
podman load -i /var/zabbix/zabbix-web-nginx-mysql.tar
podman images
podman tag docker.io/library/mysql:8.4 localhost/mysql:latest
podman tag docker.io/zabbix/zabbix-java-gateway:latest localhost/zabbix-java-gateway:latest
podman tag docker.io/zabbix/zabbix-server-mysql:latest localhost/zabbix-server-mysql:latest
podman tag docker.io/zabbix/zabbix-web-nginx-mysql:latest localhost/zabbix-web-nginx-mysql:latest
# d) omrežje
podman network create --subnet 172.20.0.0/16 --ip-range 172.20.240.0/20 --gateway 172.20.0.1 zabbix-net
podman network inspect zabbix-net
# e) zabojniki po vrsti
mkdir -p /var/zabbix/mysql84
podman run -d --name zabbix-db --network zabbix-net -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_ROOT_PASSWORD='Root@2027' -e MYSQL_PASSWORD='Zabbix@2027' -v /var/zabbix/mysql84:/var/lib/mysql:Z --restart always localhost/mysql:latest
podman exec zabbix-db mysql -uroot -p'Root@2027' -e "SELECT 1;"
podman logs --tail 50 zabbix-db
podman run -d --name zabbix-java-gateway --network zabbix-net --restart always localhost/zabbix-java-gateway:latest
# samo pri ročnem uvozu baze (sicer jo napolni zabbix-server)
mkdir -p /var/zabbix/sql
podman exec -i zabbix-db mysql -uroot -p'Root@2027' zabbix < /var/zabbix/sql/schema.sql
podman exec -i zabbix-db mysql -uroot -p'Root@2027' zabbix < /var/zabbix/sql/images.sql
podman exec -i zabbix-db mysql -uroot -p'Root@2027' zabbix < /var/zabbix/sql/data.sql
# strežnik in splet
podman run -d --name zabbix-server --network zabbix-net -e DB_SERVER_HOST=zabbix-db -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_PASSWORD='Zabbix@2027' -e ZBX_DB_NAME=zabbix -e ZBX_JAVAGATEWAY=zabbix-java-gateway -p 10051:10051 --restart always localhost/zabbix-server-mysql:latest
podman run -d --name zabbix-web --network zabbix-net -e ZBX_SERVER_HOST=zabbix-server -e DB_SERVER_HOST=zabbix-db -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_PASSWORD='Zabbix@2027' -e PHP_TZ=Europe/Ljubljana -p 8080:8080 --restart always localhost/zabbix-web-nginx-mysql:latest
systemctl enable podman-restart.service
# f) preverjanje
podman ps
podman logs --tail 50 zabbix-server
podman exec zabbix-db mysql -uroot -p'Root@2027' zabbix -e "SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM images; SELECT VERSION();"
curl -fsS --max-time 10 http://127.0.0.1:8080/ | grep -Ei 'Username|Password|Sign in'
# g) SNMP
cp /etc/snmp/snmpd.conf /etc/snmp/snmpd.conf.before-task3
# /etc/snmp/snmpd.conf
agentaddress udp:161,udp6:161
com2sec readonly default creditbank
com2sec6 readonly default creditbank
group readonly v1 readonly
group readonly v2c readonly
view all included .1
access readonly "" any noauth exact all none none
includeAllDisks 0%
systemctl enable --now snmpd
systemctl restart snmpd
systemctl is-active snmpd
snmpget -v2c -c 'creditbank' 10.1.40.111 1.3.6.1.2.1.1.5.0
snmpwalk -v2c -c 'creditbank' 10.1.40.111 1.3.6.1.2.1.25.2.3.1.1 | head -n 10
# Zabbix v brskalniku: Hosts → Create host (lin-node1, Linux servers, SNMP 10.1.40.111:161, SNMPv2, creditbank, Linux by SNMP)`,
verify:['podman ps','podman network inspect zabbix-net','findmnt /mnt/3rd','systemctl is-active snmpd',"snmpget -v2c -c 'creditbank' 10.1.40.111 1.3.6.1.2.1.1.5.0","ss -lunp | grep ':161'"],
vm:[['ISO v ESXi',['Edit settings → CD/DVD Drive 2 → Datastore ISO file → 3rd_party; obkljukaj Connect in Connect at power on.','V VM-ju z lsblk preveri, da se je pojavil sr1. Šele nato priklopi.']],
['Prijava v Zabbix',['Z drugega računalnika odpri http://10.1.40.111:8080/ (vpiši naslov svojega VM-ja).','Prijavi se kot Admin (privzeto geslo je zabbix) in preveri, da se odpre Dashboard brez napake baze.']],
['Gostitelj prek SNMP',['Data collection → Hosts → Create host.','Host name: lin-node1, Host groups: Linux servers (če je ni, jo ustvari).','Interfaces → Add → SNMP: naslov VM-ja, vrata 161, SNMPv2, ista skupnost kot v snmpd.conf.','Templates: izberi »Linux by SNMP« in shrani (Add).','Počakaj, da oznaka SNMP pri gostitelju postane zelena, nato v Monitoring → Latest data preveri, da prihajajo vrednosti.']]],
steps:[
...S24('a) ISO',
[N1,'Izpiši naprave s stolpci NAME, TYPE, SIZE in MOUNTPOINT ter poišči drugi pogon CD (sr1).',['lsblk -o NAME,TYPE,SIZE,MOUNTPOINT','lsblk']],
[N1,'Ustvari mapo /mnt/3rd.',['mkdir -p /mnt/3rd','mkdir /mnt/3rd']],
[N1,'Priklopi /dev/sr1 na /mnt/3rd.',['mount /dev/sr1 /mnt/3rd','mount -t iso9660 /dev/sr1 /mnt/3rd']],
[N1,'Preveri, ali je /mnt/3rd priklopljen.','findmnt /mnt/3rd'],
[F('/etc/fstab'),'Zagotovi trajni priklop: /dev/sr1 na /mnt/3rd, iso9660, samo branje, zagon ne odpove brez ISO, 0 0.',['/dev/sr1 /mnt/3rd iso9660 ro,nofail 0 0','/dev/sr1 /mnt/3rd iso9660 defaults,ro,nofail 0 0','/dev/sr1 /mnt/3rd iso9660 nofail,ro 0 0'],null,'txt'],
[N1,'Priklopi vse iz fstab in s tem preveri vrstico.','mount -a']),
...S24('b) Podman',
[N1,'Iz lokalnega repozitorija namesti Podman, strežnik SNMP in orodja SNMP (podman, snmpd, snmp).',perm(['podman','snmpd','snmp']).flatMap(p=>['apt install '+p,'apt install -y '+p])],
[N1,'Poišči vse datoteke na /mnt/3rd (kje so arhivi slik).','find /mnt/3rd -type f'],
[N1,'Ustvari mapo /var/zabbix.',['mkdir -p /var/zabbix','mkdir /var/zabbix']],
[N1,'Kopiraj vse štiri arhive (.tar) z /mnt/3rd v /var/zabbix/.',['cp /mnt/3rd/*.tar /var/zabbix/','cp /mnt/3rd/*.tar /var/zabbix']]),
...S24('c) Slike',
...['mysql','zabbix-java-gateway','zabbix-server-mysql','zabbix-web-nginx-mysql'].map(x=>[N1,`Uvozi sliko iz /var/zabbix/${x}.tar.`,[`podman load -i /var/zabbix/${x}.tar`,`podman load --input /var/zabbix/${x}.tar`,`podman load < /var/zabbix/${x}.tar`]]),
[N1,'Prikaži uvožene slike (imena in oznake).',['podman images','podman image ls','podman image list']],
...[['library/mysql:8.4','mysql'],['zabbix/zabbix-java-gateway:latest','zabbix-java-gateway'],['zabbix/zabbix-server-mysql:latest','zabbix-server-mysql'],['zabbix/zabbix-web-nginx-mysql:latest','zabbix-web-nginx-mysql']].map(([a,b])=>[N1,`Sliko docker.io/${a} označi kot localhost/${b}:latest.`,['docker.io/'+a,a.replace('library/','')].flatMap(x=>slike(b).map(y=>`podman tag ${x} ${y}`))])),
...S24('d) Omrežje',
[N1,'Ustvari omrežje zabbix-net: podomrežje 172.20.0.0/16, naslovi zabojnikov 172.20.240.0/20, prehod 172.20.0.1.','podman network create --subnet 172.20.0.0/16 --ip-range 172.20.240.0/20 --gateway 172.20.0.1 zabbix-net'],
[N1,'Preveri podrobnosti omrežja zabbix-net.','podman network inspect zabbix-net']),
...S24('e) Zabojniki',
[N1,'Ustvari mapo za podatke baze /var/zabbix/mysql84.',['mkdir -p /var/zabbix/mysql84','mkdir /var/zabbix/mysql84']],
[N1,'1. Zaženi MySQL v ozadju: ime zabbix-db, omrežje zabbix-net, baza zabbix, uporabnik zabbix, geslo root Root@2027, geslo uporabnika Zabbix@2027, mapa /var/zabbix/mysql84 → /var/lib/mysql (:Z), vedno znova zaženi, slika localhost/mysql:latest.',zagon('mysql',"--name zabbix-db --network zabbix-net -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_ROOT_PASSWORD='Root@2027' -e MYSQL_PASSWORD='Zabbix@2027' -v /var/zabbix/mysql84:/var/lib/mysql:Z").flatMap(a=>[a,a.replace(':Z ',' ')]).flatMap(a=>[a,a+' --character-set-server=utf8mb4 --collation-server=utf8mb4_bin'])],
[N1,'V zabojniku zabbix-db kot root (geslo Root@2027) izvedi SELECT 1; in s tem preveri, da baza odgovarja.',['SELECT 1;','SELECT 1','select 1;','select 1'].flatMap(q=>rootDb(` -e "${q}"`))],
[N1,'Prikaži zadnjih 50 vrstic dnevnika zabojnika zabbix-db.',['podman logs --tail 50 zabbix-db','podman logs --tail=50 zabbix-db']],
[N1,'2. Zaženi Java gateway v ozadju: ime zabbix-java-gateway, omrežje zabbix-net, vedno znova zaženi, slika localhost/zabbix-java-gateway:latest.',zagon('zabbix-java-gateway','--name zabbix-java-gateway --network zabbix-net')],
[N1,'3. Zaženi strežnik v ozadju: ime zabbix-server, omrežje zabbix-net, strežnik baze zabbix-db, baza zabbix (tudi ZBX_DB_NAME), uporabnik zabbix, geslo Zabbix@2027, Java gateway zabbix-java-gateway, vrata 10051, vedno znova zaženi, slika localhost/zabbix-server-mysql:latest.',zagon('zabbix-server-mysql',"--name zabbix-server --network zabbix-net -e DB_SERVER_HOST=zabbix-db -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_PASSWORD='Zabbix@2027' -e ZBX_DB_NAME=zabbix -e ZBX_JAVAGATEWAY=zabbix-java-gateway -p 10051:10051").flatMap(a=>[a,a.replace(' -e ZBX_DB_NAME=zabbix','')])],
[N1,'4. Zaženi spletni vmesnik v ozadju: ime zabbix-web, omrežje zabbix-net, strežnik Zabbix zabbix-server, strežnik baze zabbix-db, baza zabbix, uporabnik zabbix, geslo Zabbix@2027, časovni pas Europe/Ljubljana, vrata 8080 → 8080, vedno znova zaženi, slika localhost/zabbix-web-nginx-mysql:latest.',zagon('zabbix-web-nginx-mysql',"--name zabbix-web --network zabbix-net -e ZBX_SERVER_HOST=zabbix-server -e DB_SERVER_HOST=zabbix-db -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_PASSWORD='Zabbix@2027' -e PHP_TZ=Europe/Ljubljana -p 8080:8080")]),
...S24('f) Preverjanje',
[N1,'Preveri, ali tečejo vsi štirje zabojniki.',['podman ps','podman container ls']],
[N1,'Prikaži zadnjih 50 vrstic dnevnika zabojnika zabbix-server.',['podman logs --tail 50 zabbix-server','podman logs --tail=50 zabbix-server']],
[N1,'V bazi zabbix (root, geslo Root@2027) preštej vrstice tabel users in images ter izpiši različico: SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM images; SELECT VERSION();',rootDb(' zabbix -e "SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM images; SELECT VERSION();"')],
[N1,'S curl (-fsS, največ 10 s) odpri http://127.0.0.1:8080/ in z grep -Ei poišči Username|Password|Sign in.',['127.0.0.1','localhost'].flatMap(h=>['/',''].map(p=>`curl -fsS --max-time 10 http://${h}:8080${p} | grep -Ei 'Username|Password|Sign in'`))]),
...S24('g) SNMP',
[N1,'Naredi varnostno kopijo /etc/snmp/snmpd.conf z imenom snmpd.conf.before-task3 v isti mapi.','cp /etc/snmp/snmpd.conf /etc/snmp/snmpd.conf.before-task3'],
[SN,'Poslušaj na UDP 161 za IPv4 in IPv6.',['agentaddress udp:161,udp6:161','agentAddress udp:161,udp6:161'],null,'txt'],
[SN,'Skupnost creditbank od koderkoli (default) poveži z varnostnim imenom readonly (IPv4).','com2sec readonly default creditbank',null,'txt'],
[SN,'Enako naredi za IPv6.','com2sec6 readonly default creditbank',null,'txt'],
[SN,'V skupino readonly dodaj varnostno ime readonly za SNMP v1.','group readonly v1 readonly',null,'txt'],
[SN,'V skupino readonly dodaj varnostno ime readonly za SNMP v2c.','group readonly v2c readonly',null,'txt'],
[SN,'Ustvari pogled all, ki vključuje celotno drevo (.1).','view all included .1',null,'txt'],
[SN,'Skupini readonly dovoli branje pogleda all: kontekst "", model any, raven noauth, ujemanje exact, brez pisanja in obvestil (none none).','access readonly "" any noauth exact all none none',null,'txt'],
[SN,'Vključi vse diske, prag 0 %.',['includeAllDisks 0%','includeALLDisks 0%'],null,'txt'],
[N1,'Omogoči in takoj zaženi snmpd.','systemctl enable --now snmpd'],
[N1,'Ponovno zaženi snmpd, da prebere nove nastavitve.','systemctl restart snmpd'],
[N1,'Preveri, ali je snmpd aktiven.',['systemctl is-active snmpd','systemctl status snmpd']],
[N1,'S SNMP v2c in skupnostjo creditbank preberi ime sistema (1.3.6.1.2.1.1.5.0) z 10.1.40.111. Pričakuj lin-node1.',snmp('snmpget','1.3.6.1.2.1.1.5.0')],
[N1,'S snmpwalk preberi vejo 1.3.6.1.2.1.25.2.3.1.1 z 10.1.40.111 (v2c, creditbank) in izpiši prvih 10 vrstic.',snmp('snmpwalk','1.3.6.1.2.1.25.2.3.1.1').flatMap(a=>[a+' | head -n 10',a+' | head'])]),
...S24('g) Gostitelj',
[ZB('Host name'),'V brskalniku odpri Hosts → Create host in vpiši ime gostitelja (enako, kot ga vrne snmpget).','lin-node1',null,'txt'],
[ZB('Host groups'),'Vpiši skupino za strežnike Linux.','Linux servers',null,'txt'],
[ZB('Interfaces › Add'),'Izberi vrsto vmesnika za nadzor brez agenta.','SNMP',null,'txt'],
[ZB('IP address'),'Vpiši naslov strežnika lin-node1.','10.1.40.111',null,'txt'],
[ZB('Port'),'Vpiši vrata SNMP.','161',null,'txt'],
[ZB('SNMP version'),'Izberi različico, ki uporablja skupnost in podpira hitro branje (bulk).',['SNMPv2','SNMPv2c'],null,'txt'],
[ZB('SNMP community'),'Vpiši skupnost iz snmpd.conf.','creditbank',null,'txt'],
[ZB('Templates'),'Izberi predlogo za Linux prek SNMP.','Linux by SNMP',null,'txt'])
]},


{id:'l-net',title:'Omrežje, ime, hosts',dev:['lin-db01 .11','lin-zbx01 .12','lin-proxy01 .21','lab-client .100'],
theory:['Debian 13 strežnik uporablja ifupdown: /etc/network/interfaces. Ime vmesnika preveri z ip a (na ESXi pogosto ens192, na Proxmox ens18).','FQDN: hostnamectl + vrstica v /etc/hosts.','DNS odjemalec: /etc/resolv.conf (nameserver, search lab.local).'],
ref:`# /etc/network/interfaces
auto ens192
iface ens192 inet static
    address 192.168.50.11/24
    gateway 192.168.50.1

# /etc/resolv.conf
search lab.local
nameserver 192.168.50.21

hostnamectl set-hostname lin-db01.lab.local
echo "192.168.50.11 lin-db01.lab.local lin-db01" >> /etc/hosts
systemctl restart networking
timedatectl set-timezone Europe/Ljubljana`,
verify:['ip a','ip r','hostname -f','ping -c 3 192.168.50.1','cat /etc/resolv.conf'],
steps:[
[H('lin-db01'),'Prikaži IP naslove vmesnikov.',['ip a','ip addr','ip address']],
[F('/etc/network/interfaces'),'Dodaj vrstico, ki ob zagonu prižge ens192.','auto ens192',null,'txt'],
[F('/etc/network/interfaces'),'Nastavi statično konfiguracijo IPv4 za ens192.','iface ens192 inet static',null,'txt'],
[F('/etc/network/interfaces'),'Nastavi naslov 192.168.50.11/24.','address 192.168.50.11/24',null,'txt'],
[F('/etc/network/interfaces'),'Nastavi prehod 192.168.50.1.','gateway 192.168.50.1',null,'txt'],
[H('lin-db01'),'Uveljavi omrežne nastavitve.','systemctl restart networking'],
[H('lin-db01'),'Nastavi ime lin-db01.lab.local.','hostnamectl set-hostname lin-db01.lab.local'],
[F('/etc/hosts'),'Dodaj vrstico za ta strežnik (IP, FQDN, kratko ime).','192.168.50.11 lin-db01.lab.local lin-db01',null,'txt'],
[F('/etc/resolv.conf'),'Nastavi DNS strežnik 192.168.50.21.','nameserver 192.168.50.21',null,'txt'],
[H('lin-db01'),'Nastavi časovni pas Europe/Ljubljana.','timedatectl set-timezone Europe/Ljubljana'],
[H('lin-db01'),'Prikaži usmerjevalno tabelo.',['ip r','ip route']]
]},

{id:'l-apt',title:'apt iz namestitvenega ISO',dev:['vsi Debian strežniki'],
theory:['Brez interneta: priklopi ISO (CD-ROM ali datoteko) in ga dodaj kot vir.','apt-cdrom add samodejno doda vir iz vstavljenega CD-ja.','Ročno: deb [trusted=yes] file:/mnt/iso trixie main. Spletne vire zakomentiraj.','Trajni priklop: vrstica v /etc/fstab.'],
ref:`mkdir -p /mnt/iso
mount /dev/sr0 /mnt/iso
# ali ISO datoteka:
mount -o loop /root/debian-13.iso /mnt/iso
# /etc/fstab
/dev/sr0  /mnt/iso  iso9660  ro,nofail  0  0
# /etc/apt/sources.list
# deb http://deb.debian.org/debian trixie main
deb [trusted=yes] file:/mnt/iso trixie main
apt update
apt install -y vim curl`,
verify:['apt policy','findmnt /mnt/iso','ls /mnt/iso/dists'],
steps:[
[H('lin-db01'),'Ustvari mapo /mnt/iso (s starši).','mkdir -p /mnt/iso'],
[H('lin-db01'),'Priklopi CD-ROM /dev/sr0 na /mnt/iso.','mount /dev/sr0 /mnt/iso'],
[H('lin-db01'),'Priklopi ISO datoteko /root/debian-13.iso na /mnt/iso (loop).','mount -o loop /root/debian-13.iso /mnt/iso'],
[F('/etc/fstab'),'Dodaj trajni priklop /dev/sr0 na /mnt/iso, iso9660, samo branje, nofail.','/dev/sr0 /mnt/iso iso9660 ro,nofail 0 0',null,'txt'],
[F('/etc/apt/sources.list'),'Dodaj vir iz ISO-ja za trixie main (brez preverjanja podpisa).','deb [trusted=yes] file:/mnt/iso trixie main',null,'txt'],
[H('lin-db01'),'Ali pa samodejno dodaj vstavljen CD kot vir.','apt-cdrom add'],
[H('lin-db01'),'Osveži seznam paketov.','apt update'],
[H('lin-db01'),'Namesti vim brez vprašanja.',['apt install -y vim','apt install vim -y','apt-get install -y vim']]
]},

{id:'l-ssh',title:'Uporabniki, sudo in SSH ključi',dev:['vsi','lab-client'],
theory:['Uporabnik z sudo: adduser + usermod -aG sudo.','Ključi: ssh-keygen (ed25519) na odjemalcu, ssh-copy-id na strežnik.','sshd_config: PermitRootLogin no, PasswordAuthentication no (šele ko ključ dela!). Test: sshd -t.','Na Debianu se storitev imenuje ssh.'],
ref:`adduser admin
usermod -aG sudo admin
# na lab-client kot admin
ssh-keygen -t ed25519
ssh-copy-id admin@192.168.50.11
# /etc/ssh/sshd_config
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
AllowGroups sudo
sshd -t
systemctl restart ssh`,
verify:['ssh admin@192.168.50.11','id admin','ss -tlpn | grep :22','journalctl -u ssh'],
steps:[
[H('lin-db01'),'Ustvari uporabnika admin.',['adduser admin','useradd -m -s /bin/bash admin']],
[H('lin-db01'),'Dodaj ga v skupino sudo.',['usermod -aG sudo admin','adduser admin sudo','gpasswd -a admin sudo']],
['admin@lab-client:~$','Na odjemalcu ustvari par ključev tipa ed25519.','ssh-keygen -t ed25519'],
['admin@lab-client:~$','Kopiraj javni ključ na admin@192.168.50.11.','ssh-copy-id admin@192.168.50.11'],
[F('/etc/ssh/sshd_config'),'Prepovej prijavo root uporabnika.','PermitRootLogin no',null,'txt'],
[F('/etc/ssh/sshd_config'),'Prepovej prijavo z geslom.','PasswordAuthentication no',null,'txt'],
[H('lin-db01'),'Preveri sintakso sshd konfiguracije.','sshd -t'],
[H('lin-db01'),'Ponovno zaženi SSH storitev.',['systemctl restart ssh','systemctl restart sshd']],
['admin@lab-client:~$','Poveži se na lin-db01.lab.local kot admin.','ssh admin@lin-db01.lab.local']
]},

{id:'l-bind',title:'DNS: BIND9',dev:['lin-proxy01 (predpostavka)'],
theory:['Cone v /etc/bind/named.conf.local, nastavitve (forwarders, allow-query) v named.conf.options.','Vsaka sprememba cone = višji serial.','Imena v zonski datoteki brez pike so relativna; FQDN konča s piko!','Preveri z named-checkconf in named-checkzone, nato rndc reload.'],
ref:`apt install -y bind9 bind9-utils
# /etc/bind/named.conf.local
zone "lab.local" {
    type master;
    file "/etc/bind/db.lab.local";
};
zone "50.168.192.in-addr.arpa" {
    type master;
    file "/etc/bind/db.192.168.50";
};
# /etc/bind/named.conf.options
options {
    directory "/var/cache/bind";
    forwarders { 8.8.8.8; };
    allow-query { localhost; 192.168.50.0/24; };
    recursion yes;
    listen-on { any; };
};
# /etc/bind/db.lab.local
$TTL 86400
@   IN SOA lin-proxy01.lab.local. admin.lab.local. (
        2027011501 3600 1800 604800 86400 )
@            IN NS    lin-proxy01.lab.local.
lin-proxy01  IN A     192.168.50.21
lin-db01     IN A     192.168.50.11
lin-zbx01    IN A     192.168.50.12
lab-client   IN A     192.168.50.100
zabbix       IN CNAME lin-zbx01
# /etc/bind/db.192.168.50
11  IN PTR lin-db01.lab.local.`,
verify:['named-checkconf','named-checkzone lab.local /etc/bind/db.lab.local','dig @192.168.50.21 lin-db01.lab.local','dig -x 192.168.50.11 @192.168.50.21'],
steps:[
[H('lin-proxy01'),'Namesti BIND in orodja.',['apt install -y bind9 bind9-utils','apt install bind9 bind9-utils -y','apt install -y bind9 bind9utils']],
[F('named.conf.local'),'Začni definicijo cone lab.local.','zone "lab.local" {',null,'txt'],
[F('named.conf.local'),'Nastavi ta strežnik kot glavnega (master).',['type master;','type primary;'],null,'txt'],
[F('named.conf.local'),'Nastavi datoteko cone /etc/bind/db.lab.local.','file "/etc/bind/db.lab.local";',null,'txt'],
[F('named.conf.local'),'Začni definicijo reverse cone za 192.168.50.0/24.','zone "50.168.192.in-addr.arpa" {',null,'txt'],
[F('db.lab.local'),'Dodaj A zapis: lin-db01 → 192.168.50.11.','lin-db01 IN A 192.168.50.11',null,'txt'],
[F('db.lab.local'),'Dodaj NS zapis za cono: lin-proxy01.lab.local. (s piko).','@ IN NS lin-proxy01.lab.local.',null,'txt'],
[F('db.lab.local'),'Dodaj CNAME zabbix → lin-zbx01.','zabbix IN CNAME lin-zbx01',null,'txt'],
[F('db.192.168.50'),'Dodaj PTR zapis za .11 → lin-db01.lab.local.','11 IN PTR lin-db01.lab.local.',null,'txt'],
[F('named.conf.options'),'Posreduj neznane poizvedbe na 8.8.8.8.','forwarders { 8.8.8.8; };',null,'txt'],
[H('lin-proxy01'),'Preveri sintakso konfiguracije.','named-checkconf'],
[H('lin-proxy01'),'Preveri cono lab.local v /etc/bind/db.lab.local.','named-checkzone lab.local /etc/bind/db.lab.local'],
[H('lin-proxy01'),'Ponovno naloži BIND.',['rndc reload','systemctl reload named','systemctl restart named','systemctl restart bind9']],
[H('lab-client'),'Vprašaj 192.168.50.21 za lin-db01.lab.local.','dig @192.168.50.21 lin-db01.lab.local'],
[H('lab-client'),'Naredi obratno poizvedbo za 192.168.50.11.',['dig -x 192.168.50.11','dig -x 192.168.50.11 @192.168.50.21']]
]},

{id:'l-db',title:'MariaDB / MySQL',dev:['lin-db01 .11'],
theory:['Debian ima mariadb-server (združljiv z MySQL). Varnost: mariadb-secure-installation.','Za oddaljen dostop (Zabbix na lin-zbx01): bind-address = 0.0.0.0 v 50-server.cnf in uporabnik @ naslov odjemalca.','Zabbix baza: utf8mb4 + utf8mb4_bin. Za uvoz sheme začasno log_bin_trust_function_creators = 1.'],
ref:`apt install -y mariadb-server
mariadb-secure-installation
# /etc/mysql/mariadb.conf.d/50-server.cnf
bind-address = 0.0.0.0
systemctl restart mariadb
mariadb -u root -p
CREATE DATABASE zabbix CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
CREATE USER 'zabbix'@'192.168.50.12' IDENTIFIED BY 'Skills@2027';
GRANT ALL PRIVILEGES ON zabbix.* TO 'zabbix'@'192.168.50.12';
SET GLOBAL log_bin_trust_function_creators = 1;
FLUSH PRIVILEGES;
# varnostna kopija
mysqldump zabbix > /root/zabbix.sql`,
verify:['ss -tlpn | grep 3306','SHOW DATABASES;','SELECT user,host FROM mysql.user;','mariadb -h 192.168.50.11 -u zabbix -p (z lin-zbx01)'],
steps:[
[H('lin-db01'),'Namesti MariaDB strežnik.',['apt install -y mariadb-server','apt install mariadb-server -y']],
[H('lin-db01'),'Zaženi čarovnika za varno namestitev.',['mariadb-secure-installation','mysql_secure_installation']],
[F('50-server.cnf'),'Poslušaj na vseh naslovih.','bind-address = 0.0.0.0',null,'txt'],
[H('lin-db01'),'Ponovno zaženi MariaDB.',['systemctl restart mariadb','systemctl restart mysql']],
['MariaDB [(none)]>','Ustvari bazo zabbix z utf8mb4 in collate utf8mb4_bin.','CREATE DATABASE zabbix CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;',null,'sql'],
['MariaDB [(none)]>',"Ustvari uporabnika zabbix z naslova 192.168.50.12 z geslom Skills@2027.","CREATE USER 'zabbix'@'192.168.50.12' IDENTIFIED BY 'Skills@2027';",null,'sql'],
['MariaDB [(none)]>','Daj mu vse pravice na bazi zabbix.',"GRANT ALL PRIVILEGES ON zabbix.* TO 'zabbix'@'192.168.50.12';",null,'sql'],
['MariaDB [(none)]>','Dovoli ustvarjanje funkcij pri uvozu sheme.','SET GLOBAL log_bin_trust_function_creators = 1;',null,'sql'],
['MariaDB [(none)]>','Osveži pravice.','FLUSH PRIVILEGES;',null,'sql'],
['MariaDB [(none)]>','Prikaži vse baze.','SHOW DATABASES;',null,'sql'],
[H('lin-db01'),'Izvozi bazo zabbix v /root/zabbix.sql.','mysqldump zabbix > /root/zabbix.sql']
]},

{id:'l-docker',title:'Docker + Zabbix',dev:['lin-zbx01 .12','lin-db01 (baza)'],
theory:['Debian 13: paket docker.io. Brez interneta slike naložiš z docker load -i <datoteka.tar>.','Zabbix server: DB_SERVER_HOST kaže na lin-db01, MYSQL_USER/MYSQL_PASSWORD. Posluša na 10051.','Zabbix web (nginx) posluša v zabojniku na 8080 → -p 80:8080. ZBX_SERVER_HOST = ime server zabojnika v istem docker omrežju.','--restart unless-stopped = zažene se po ponovnem zagonu. Imena slik/tagov preveri z docker images.'],
ref:`apt install -y docker.io
systemctl enable --now docker
docker load -i /mnt/iso/zabbix-server-mysql.tar
docker network create --subnet 172.20.0.0/16 --ip-range 172.20.240.0/20 zabbix-net
docker run -d --name zabbix-server --network zabbix-net \\
  -e DB_SERVER_HOST=192.168.50.11 -e MYSQL_USER=zabbix -e MYSQL_PASSWORD=Skills@2027 \\
  -p 10051:10051 --restart unless-stopped zabbix/zabbix-server-mysql:alpine-7.0-latest
docker run -d --name zabbix-web --network zabbix-net \\
  -e ZBX_SERVER_HOST=zabbix-server -e DB_SERVER_HOST=192.168.50.11 \\
  -e MYSQL_USER=zabbix -e MYSQL_PASSWORD=Skills@2027 -e PHP_TZ=Europe/Ljubljana \\
  -p 80:8080 --restart unless-stopped zabbix/zabbix-web-nginx-mysql:alpine-7.0-latest
# agent na ostalih strežnikih
apt install -y zabbix-agent
# /etc/zabbix/zabbix_agentd.conf
Server=192.168.50.12
ServerActive=192.168.50.12
Hostname=lin-db01
systemctl restart zabbix-agent
# Web: http://192.168.50.12  Admin / zabbix`,
verify:['docker ps','docker logs zabbix-server','docker images','docker network inspect zabbix-net'],
steps:[
[H('lin-zbx01'),'Namesti Docker iz Debian repozitorija.',['apt install -y docker.io','apt install docker.io -y']],
[H('lin-zbx01'),'Omogoči in takoj zaženi docker.','systemctl enable --now docker'],
[H('lin-zbx01'),'Naloži sliko iz datoteke /mnt/iso/zabbix-server-mysql.tar.','docker load -i /mnt/iso/zabbix-server-mysql.tar'],
[H('lin-zbx01'),'Prikaži naložene slike.','docker images'],
[H('lin-zbx01'),'Ustvari omrežje zabbix-net: 172.20.0.0/16, obseg 172.20.240.0/20.','docker network create --subnet 172.20.0.0/16 --ip-range 172.20.240.0/20 zabbix-net'],
[H('lin-zbx01'),'Zaženi zabbix-server (v ozadju, omrežje zabbix-net, baza 192.168.50.11, user zabbix, geslo Skills@2027, port 10051, restart unless-stopped, slika zabbix/zabbix-server-mysql:alpine-7.0-latest).','docker run -d --name zabbix-server --network zabbix-net -e DB_SERVER_HOST=192.168.50.11 -e MYSQL_USER=zabbix -e MYSQL_PASSWORD=Skills@2027 -p 10051:10051 --restart unless-stopped zabbix/zabbix-server-mysql:alpine-7.0-latest','Možnosti lahko pišeš v poljubnem vrstnem redu, slika pa je zadnja.'],
[H('lin-zbx01'),'Prikaži zabojnike, ki tečejo.','docker ps'],
[H('lin-zbx01'),'Prikaži dnevnik zabojnika zabbix-server.',['docker logs zabbix-server','docker logs -f zabbix-server']],
[H('lin-db01'),'Na lin-db01 namesti Zabbix agenta.',['apt install -y zabbix-agent','apt install zabbix-agent -y']],
[F('zabbix_agentd.conf'),'Dovoli pasivne preglede s strežnika 192.168.50.12.','Server=192.168.50.12',null,'txt'],
[F('zabbix_agentd.conf'),'Nastavi aktivne preglede na 192.168.50.12.','ServerActive=192.168.50.12',null,'txt'],
[H('lin-db01'),'Ponovno zaženi agenta.','systemctl restart zabbix-agent']
]},

{id:'l-proxy',title:'Proxy: Squid in Nginx reverse proxy',dev:['lin-proxy01 .21'],
theory:['Forward proxy (Squid, vrata 3128): odjemalci gredo prek njega na splet. Na Debianu dodaj svoja pravila v /etc/squid/conf.d/.','Reverse proxy (Nginx): spletni promet za notranje storitve (npr. Zabbix) gre prek proxy-ja.','Squid: acl + http_access allow pred deny all. Preveri s squid -k parse.','Odjemalec: http_proxy spremenljivka ali apt proxy v /etc/apt/apt.conf.d/.'],
ref:`apt install -y squid
# /etc/squid/conf.d/lab.conf
acl lab src 192.168.50.0/24
acl blok dstdomain .facebook.com
http_access deny blok
http_access allow lab
squid -k parse
systemctl restart squid
# odjemalec
export http_proxy=http://192.168.50.21:3128
# /etc/apt/apt.conf.d/95proxy
Acquire::http::Proxy "http://192.168.50.21:3128";

apt install -y nginx
# /etc/nginx/sites-available/zabbix
server {
    listen 80;
    server_name zabbix.lab.local;
    location / {
        proxy_pass http://192.168.50.12:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
ln -s /etc/nginx/sites-available/zabbix /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx`,
verify:['ss -tlpn | grep 3128','tail -f /var/log/squid/access.log','curl -x http://192.168.50.21:3128 http://example.com','curl -H "Host: zabbix.lab.local" http://192.168.50.21'],
steps:[
[H('lin-proxy01'),'Namesti Squid.',['apt install -y squid','apt install squid -y']],
[F('/etc/squid/conf.d/lab.conf'),'Ustvari ACL lab za omrežje 192.168.50.0/24.','acl lab src 192.168.50.0/24',null,'txt'],
[F('/etc/squid/conf.d/lab.conf'),'Ustvari ACL blok za domeno .facebook.com.','acl blok dstdomain .facebook.com',null,'txt'],
[F('/etc/squid/conf.d/lab.conf'),'Najprej prepovej blok.','http_access deny blok',null,'txt'],
[F('/etc/squid/conf.d/lab.conf'),'Dovoli lab.','http_access allow lab',null,'txt'],
[H('lin-proxy01'),'Preveri sintakso Squid konfiguracije.','squid -k parse'],
[H('lin-proxy01'),'Ponovno zaženi Squid.','systemctl restart squid'],
[H('lab-client'),'Za to sejo nastavi proxy 192.168.50.21:3128.','export http_proxy=http://192.168.50.21:3128'],
[F('/etc/apt/apt.conf.d/95proxy'),'Nastavi apt, da uporablja proxy 192.168.50.21:3128.','Acquire::http::Proxy "http://192.168.50.21:3128";',null,'txt'],
[F('sites-available/zabbix'),'V location bloku posreduj na http://192.168.50.12:80.','proxy_pass http://192.168.50.12:80;',null,'txt'],
[F('sites-available/zabbix'),'Posreduj originalni Host header.','proxy_set_header Host $host;',null,'txt'],
[H('lin-proxy01'),'Omogoči stran (simbolna povezava v sites-enabled).','ln -s /etc/nginx/sites-available/zabbix /etc/nginx/sites-enabled/'],
[H('lin-proxy01'),'Preveri nginx konfiguracijo.','nginx -t'],
[H('lin-proxy01'),'Ponovno naloži nginx.',['systemctl reload nginx','nginx -s reload']]
]},

{id:'l-rsyslog',title:'Centralni rsyslog',dev:['lin-zbx01 (strežnik, predpostavka)','ostali (odjemalci)'],
theory:['Debian 13 privzeto uporablja journald – rsyslog namesti posebej.','Strežnik: naloži imudp in imtcp, posluša na 514. Predloga loči dnevnike po hostih.','Odjemalec: @ = UDP, @@ = TCP.','Test: logger "sporocilo", nato preveri na strežniku.'],
ref:`apt install -y rsyslog
systemctl enable --now rsyslog
# strežnik /etc/rsyslog.conf
module(load="imudp")
input(type="imudp" port="514")
module(load="imtcp")
input(type="imtcp" port="514")
$template RemoteLogs,"/var/log/remote/%HOSTNAME%/%PROGRAMNAME%.log"
if $fromhost-ip != '127.0.0.1' then ?RemoteLogs
& stop
# odjemalec /etc/rsyslog.d/90-remote.conf
*.* @@192.168.50.12:514
systemctl restart rsyslog
logger "Test iz lin-db01"`,
verify:['ss -tulpn | grep 514','ls /var/log/remote/','tail /var/log/remote/lin-db01/*.log'],
steps:[
[H('lin-zbx01'),'Namesti rsyslog.',['apt install -y rsyslog','apt install rsyslog -y']],
[H('lin-zbx01'),'Omogoči in zaženi rsyslog.','systemctl enable --now rsyslog'],
[F('/etc/rsyslog.conf'),'Naloži modul za UDP sprejem.','module(load="imudp")',null,'txt'],
[F('/etc/rsyslog.conf'),'Poslušaj UDP na vratih 514.','input(type="imudp" port="514")',null,'txt'],
[F('/etc/rsyslog.conf'),'Naloži modul za TCP sprejem.','module(load="imtcp")',null,'txt'],
[F('/etc/rsyslog.conf'),'Poslušaj TCP na vratih 514.','input(type="imtcp" port="514")',null,'txt'],
[F('/etc/rsyslog.d/90-remote.conf'),'Na odjemalcu pošiljaj vse dnevnike prek TCP na 192.168.50.12:514.','*.* @@192.168.50.12:514',null,'txt'],
[H('lin-db01'),'Ponovno zaženi rsyslog na odjemalcu.','systemctl restart rsyslog'],
[H('lin-db01'),'Pošlji testno sporočilo "Test iz lin-db01".','logger "Test iz lin-db01"'],
[H('lin-zbx01'),'Preveri, ali strežnik posluša na 514 (TCP in UDP).',['ss -tulpn | grep 514','ss -tulnp | grep 514']]
]},

{id:'l-fw',title:'Požarni zid (nftables / ufw)',dev:['vsi'],
theory:['Debian 13 ima nftables; ufw je preprostejši ovoj nad njim.','Najprej dovoli SSH, šele nato vklopi!','Dovoli samo potrebno: 53 (DNS), 3306 samo z lin-zbx01, 514, 3128, 80/443, 10050/10051.'],
ref:`apt install -y ufw
ufw allow 22/tcp
ufw allow from 192.168.50.12 to any port 3306 proto tcp
ufw allow 53
ufw allow 514
ufw enable
ufw status numbered
# nftables
nft list ruleset
systemctl enable --now nftables`,
verify:['ufw status verbose','nft list ruleset'],
steps:[
[H('lin-db01'),'Namesti ufw.',['apt install -y ufw','apt install ufw -y']],
[H('lin-db01'),'Dovoli SSH (22/tcp).',['ufw allow 22/tcp','ufw allow ssh','ufw allow OpenSSH']],
[H('lin-db01'),'Dovoli MySQL 3306/tcp samo z 192.168.50.12.','ufw allow from 192.168.50.12 to any port 3306 proto tcp'],
[H('lin-db01'),'Vklopi požarni zid.','ufw enable'],
[H('lin-db01'),'Prikaži pravila s številkami.','ufw status numbered'],
[H('lin-db01'),'Prikaži celoten nftables nabor pravil.','nft list ruleset']
]},

{id:'l-web',title:'Spletni strežnik in OpenSSL',dev:['lin-proxy01 / lin-db01'],
theory:['Apache: a2enmod, a2ensite, apachectl configtest. Nginx: sites-available + simbolna povezava.','Samopodpisan certifikat z openssl req -x509; za PKI: CSR (openssl req -new) podpiše CA.','Po spremembah vedno test sintakse, nato reload.'],
ref:`apt install -y apache2
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/www.key -out /etc/ssl/certs/www.crt -subj "/CN=www.lab.local"
openssl req -new -newkey rsa:2048 -nodes -keyout www.key -out www.csr -subj "/CN=www.lab.local"
a2enmod ssl
a2ensite default-ssl
apachectl configtest
systemctl reload apache2
openssl x509 -in /etc/ssl/certs/www.crt -noout -text`,
verify:['curl -k https://www.lab.local','openssl s_client -connect 192.168.50.21:443'],
steps:[
[H('lin-proxy01'),'Namesti Apache.',['apt install -y apache2','apt install apache2 -y']],
[H('lin-proxy01'),'Ustvari samopodpisan certifikat (365 dni, RSA 2048, brez gesla) za CN=www.lab.local: ključ /etc/ssl/private/www.key, cert /etc/ssl/certs/www.crt.','openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/www.key -out /etc/ssl/certs/www.crt -subj "/CN=www.lab.local"','Možnosti v poljubnem vrstnem redu.'],
[H('lin-proxy01'),'Vklopi SSL modul.','a2enmod ssl'],
[H('lin-proxy01'),'Omogoči stran default-ssl.','a2ensite default-ssl'],
[H('lin-proxy01'),'Preveri sintakso Apache.',['apachectl configtest','apache2ctl configtest']],
[H('lin-proxy01'),'Ponovno naloži Apache.','systemctl reload apache2'],
[H('lin-proxy01'),'Prikaži vsebino certifikata /etc/ssl/certs/www.crt.','openssl x509 -in /etc/ssl/certs/www.crt -noout -text']
]},

{id:'l-storage',title:'RAID (mdadm), LVM, fstab',dev:['lin-db01'],
theory:['mdadm ustvari programski RAID; konfiguracijo shrani v /etc/mdadm/mdadm.conf in posodobi initramfs.','LVM: PV → VG → LV. Razširitev z lvextend -r (poveča tudi FS).','V fstab raje UUID (blkid). mount -a preveri fstab pred ponovnim zagonom.'],
ref:`apt install -y mdadm lvm2
mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb /dev/sdc
mdadm --detail --scan >> /etc/mdadm/mdadm.conf
update-initramfs -u
pvcreate /dev/md0
vgcreate vg_data /dev/md0
lvcreate -n lv_data -L 5G vg_data
mkfs.ext4 /dev/vg_data/lv_data
mkdir /data
# /etc/fstab
/dev/vg_data/lv_data  /data  ext4  defaults  0  2
mount -a
lvextend -r -L +1G /dev/vg_data/lv_data`,
verify:['cat /proc/mdstat','mdadm --detail /dev/md0','pvs; vgs; lvs','lsblk','df -h'],
steps:[
[H('lin-db01'),'Ustvari RAID 1 /dev/md0 iz /dev/sdb in /dev/sdc.','mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb /dev/sdc'],
[H('lin-db01'),'Prikaži stanje RAID-a v /proc.','cat /proc/mdstat'],
[H('lin-db01'),'Dodaj RAID v mdadm.conf.','mdadm --detail --scan >> /etc/mdadm/mdadm.conf'],
[H('lin-db01'),'Posodobi initramfs.','update-initramfs -u'],
[H('lin-db01'),'Ustvari PV na /dev/md0.','pvcreate /dev/md0'],
[H('lin-db01'),'Ustvari VG vg_data.','vgcreate vg_data /dev/md0'],
[H('lin-db01'),'Ustvari LV lv_data velikosti 5G.',['lvcreate -n lv_data -L 5G vg_data','lvcreate -L 5G -n lv_data vg_data']],
[H('lin-db01'),'Formatiraj ga z ext4.','mkfs.ext4 /dev/vg_data/lv_data'],
[F('/etc/fstab'),'Dodaj trajni priklop na /data.','/dev/vg_data/lv_data /data ext4 defaults 0 2',null,'txt'],
[H('lin-db01'),'Priklopi vse iz fstab.','mount -a'],
[H('lin-db01'),'Povečaj LV za 1G skupaj z datotečnim sistemom.','lvextend -r -L +1G /dev/vg_data/lv_data']
]},

/* ---------- Naloga 2022 (Linux): zahteve, ki jih pola 2024 ni imela; lab.local, 192.168.50.0/24 ---------- */
{id:'l22-proxy',title:'2022 · HAProxy s HTTPS',dev:['lin-proxy01 .21','lin-db01 .11'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop B; imena, domena in naslovi so iz tega trenerja. Ukazi so po uradni dokumentaciji, na virtualki še niso preizkušeni.','HAProxy: frontend sprejme odjemalce, backend našteje strežnike. Nov spletni strežnik dodaš z eno vrstico server, promet se razdeli sam.','Certifikat za bind … ssl crt je ena datoteka: najprej certifikat, nato zasebni ključ.','Povezava HTTP naj se vedno preusmeri na HTTPS, ne ugasne – sicer uporabnik, ki vpiše samo ime, strani ne dobi.','Spletni strežnik zadaj posluša na 8080 in sprejema samo posrednika, zato ga ni mogoče obiti.'],
ref:`# lin-db01
apt install -y apache2
# /etc/apache2/ports.conf
Listen 8080
# /etc/apache2/sites-available/splet.conf
<VirtualHost *:8080>
    DocumentRoot /var/www/splet
    <Directory /var/www/splet>
        Require ip 192.168.50.21
    </Directory>
</VirtualHost>
a2ensite splet
systemctl restart apache2
# lin-proxy01
apt install -y haproxy
cat /etc/ssl/certs/splet.crt /etc/ssl/private/splet.key > /etc/haproxy/splet.pem
chmod 600 /etc/haproxy/splet.pem
# /etc/haproxy/haproxy.cfg
frontend splet
    bind *:80
    bind *:443 ssl crt /etc/haproxy/splet.pem
    http-request redirect scheme https unless { ssl_fc }
    default_backend strezniki
backend strezniki
    balance roundrobin
    server web1 192.168.50.11:8080 check
haproxy -c -f /etc/haproxy/haproxy.cfg
systemctl restart haproxy
systemctl enable haproxy
# odjemalec: zaupaj svojemu CA
cp ca.crt /usr/local/share/ca-certificates/
update-ca-certificates
curl -I http://192.168.50.21`,
verify:['haproxy -c -f /etc/haproxy/haproxy.cfg','curl -I http://192.168.50.21'],
steps:[
...S24('Splet (lin-db01)',
[H('lin-db01'),'Namesti Apache.',['apt install -y apache2','apt install apache2 -y']],
[F('/etc/apache2/ports.conf'),'Strežnik naj posluša na vratih 8080.','Listen 8080',null,'txt'],
[F('sites-available/splet.conf'),'Začni navidezni strežnik za vse naslove na vratih 8080.','<VirtualHost *:8080>',null,'txt'],
[F('sites-available/splet.conf'),'V bloku Directory dovoli dostop samo posredniku 192.168.50.21.','Require ip 192.168.50.21',null,'txt'],
[H('lin-db01'),'Omogoči stran splet.',['a2ensite splet','a2ensite splet.conf']],
[H('lin-db01'),'Ponovno zaženi Apache, da začne poslušati na novih vratih.','systemctl restart apache2']),
...S24('HAProxy',
[H('lin-proxy01'),'Namesti HAProxy.',['apt install -y haproxy','apt install haproxy -y']],
[H('lin-proxy01'),'Certifikat /etc/ssl/certs/splet.crt in ključ /etc/ssl/private/splet.key združi v /etc/haproxy/splet.pem (v tem vrstnem redu).','cat /etc/ssl/certs/splet.crt /etc/ssl/private/splet.key > /etc/haproxy/splet.pem'],
[H('lin-proxy01'),'Datoteko /etc/haproxy/splet.pem naj bere in piše samo lastnik.',['chmod 600 /etc/haproxy/splet.pem','chmod 0600 /etc/haproxy/splet.pem']],
[F('/etc/haproxy/haproxy.cfg'),'Začni sprejemni del z imenom splet.','frontend splet',null,'txt'],
[F('/etc/haproxy/haproxy.cfg'),'Sprejemaj HTTP na vseh naslovih, vrata 80.','bind *:80',null,'txt'],
[F('/etc/haproxy/haproxy.cfg'),'Sprejemaj HTTPS na vratih 443 s certifikatom /etc/haproxy/splet.pem.','bind *:443 ssl crt /etc/haproxy/splet.pem',null,'txt'],
[F('/etc/haproxy/haproxy.cfg'),'Vsako zahtevo, ki ni šifrirana, preusmeri na https.','http-request redirect scheme https unless { ssl_fc }',null,'txt'],
[F('/etc/haproxy/haproxy.cfg'),'Promet pošlji skupini strežnikov strezniki.','default_backend strezniki',null,'txt'],
[F('/etc/haproxy/haproxy.cfg'),'Začni skupino strežnikov strezniki.','backend strezniki',null,'txt'],
[F('/etc/haproxy/haproxy.cfg'),'Zahteve razdeljuj po vrsti, vsakemu strežniku enako.','balance roundrobin',null,'txt'],
[F('/etc/haproxy/haproxy.cfg'),'Dodaj strežnik web1 na 192.168.50.11:8080 s preverjanjem dosegljivosti.','server web1 192.168.50.11:8080 check',null,'txt'],
[H('lin-proxy01'),'Preveri nastavitve HAProxy v /etc/haproxy/haproxy.cfg.','haproxy -c -f /etc/haproxy/haproxy.cfg'],
[H('lin-proxy01'),'Ponovno zaženi HAProxy.',['systemctl restart haproxy','systemctl reload haproxy']],
[H('lin-proxy01'),'HAProxy naj se zažene tudi po ponovnem zagonu strežnika.',['systemctl enable haproxy','systemctl enable --now haproxy']]),
...S24('Odjemalec',
[H('lab-client'),'Certifikat svojega overitelja ca.crt kopiraj v /usr/local/share/ca-certificates/.','cp ca.crt /usr/local/share/ca-certificates/'],
[H('lab-client'),'Osveži shrambo zaupanja vrednih overiteljev.','update-ca-certificates'],
[H('lab-client'),'Prikaži samo glave odgovora z naslova http://192.168.50.21 (pričakuješ preusmeritev).',['curl -I http://192.168.50.21','curl --head http://192.168.50.21']])
]},

{id:'l22-ftp',title:'2022 · FTP na pogonu NFS',dev:['lin-db01 .11','lin-proxy01 .21'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop B; imena, domena in naslovi so iz tega trenerja. Ukazi so po uradni dokumentaciji, na virtualki še niso preizkušeni.','Datoteke, ki pridejo prek FTP na lin-proxy01, so v resnici na lin-db01: domača mapa uporabnika je priklopljena prek NFS.','NFS prenaša številko uporabnika (UID), ne imena. Uporabnik ftpuser mora imeti na obeh straneh isto, tu 2001.','_netdev pove sistemu, da pogon priklopi šele, ko omrežje deluje.','chroot uporabnika zapre v njegovo mapo. Ker sme vanjo tudi pisati, vsftpd zahteva še allow_writeable_chroot.','Pasivni FTP odpira dodatna vrata: določi obseg in ga dovoli na požarnem zidu.'],
ref:`# lin-db01
apt install -y nfs-kernel-server
mkdir -p /srv/ftp
chown 2001:2001 /srv/ftp
# /etc/exports
/srv/ftp 192.168.50.21(rw,sync,no_subtree_check)
exportfs -ra
# lin-proxy01
apt install -y vsftpd nfs-common
useradd -u 2001 -m -s /bin/bash ftpuser
passwd ftpuser
# /etc/fstab
192.168.50.11:/srv/ftp /home/ftpuser nfs defaults,_netdev 0 0
mount -a
# /etc/vsftpd.conf
local_enable=YES
write_enable=YES
chroot_local_user=YES
allow_writeable_chroot=YES
pasv_min_port=40000
pasv_max_port=40100
systemctl restart vsftpd
# odjemalec
curl -T pogodba.txt ftp://192.168.50.21/ --user ftpuser`,
verify:['findmnt /home/ftpuser','ls -l /srv/ftp'],
steps:[
...S24('NFS (lin-db01)',
[H('lin-db01'),'Namesti strežnik NFS.',['apt install -y nfs-kernel-server','apt install nfs-kernel-server -y']],
[H('lin-db01'),'Ustvari mapo /srv/ftp.',['mkdir -p /srv/ftp','mkdir /srv/ftp']],
[H('lin-db01'),'Lastnik in skupina mape /srv/ftp naj imata številko 2001.','chown 2001:2001 /srv/ftp'],
[F('/etc/exports'),'Mapo /srv/ftp ponudi samo strežniku 192.168.50.21 (rw, sync, no_subtree_check).','/srv/ftp 192.168.50.21(rw,sync,no_subtree_check)',null,'txt'],
[H('lin-db01'),'Ponovno izvozi vse mape.','exportfs -ra']),
...S24('FTP (lin-proxy01)',
[H('lin-proxy01'),'Namesti vsftpd in odjemalca NFS.',['apt install -y vsftpd nfs-common','apt install vsftpd nfs-common -y','apt install -y nfs-common vsftpd']],
[H('lin-proxy01'),'Ustvari uporabnika ftpuser s številko 2001, domačo mapo in lupino /bin/bash.','useradd -u 2001 -m -s /bin/bash ftpuser'],
[H('lin-proxy01'),'Uporabniku ftpuser nastavi geslo.','passwd ftpuser'],
[F('/etc/fstab'),'Mapo 192.168.50.11:/srv/ftp ob zagonu priklopi na /home/ftpuser (nfs; možnosti defaults in _netdev; na koncu 0 0).','192.168.50.11:/srv/ftp /home/ftpuser nfs defaults,_netdev 0 0',null,'txt'],
[H('lin-proxy01'),'Priklopi vse iz /etc/fstab.','mount -a'],
[F('/etc/vsftpd.conf'),'Dovoli prijavo lokalnim uporabnikom.','local_enable=YES',null,'txt'],
[F('/etc/vsftpd.conf'),'Dovoli nalaganje datotek.','write_enable=YES',null,'txt'],
[F('/etc/vsftpd.conf'),'Uporabnika zapri v njegovo domačo mapo.','chroot_local_user=YES',null,'txt'],
[F('/etc/vsftpd.conf'),'Dovoli, da v mapo, v katero je zaprt, tudi piše.','allow_writeable_chroot=YES',null,'txt'],
[F('/etc/vsftpd.conf'),'Najnižja vrata pasivnega načina naj bodo 40000.','pasv_min_port=40000',null,'txt'],
[F('/etc/vsftpd.conf'),'Najvišja vrata pasivnega načina naj bodo 40100.','pasv_max_port=40100',null,'txt'],
[H('lin-proxy01'),'Ponovno zaženi vsftpd.','systemctl restart vsftpd']),
...S24('Preizkus',
[H('lab-client'),'Datoteko pogodba.txt naloži na ftp://192.168.50.21/ kot ftpuser (geslo naj vpraša sam).',['curl -T pogodba.txt ftp://192.168.50.21/ --user ftpuser','curl -T pogodba.txt ftp://192.168.50.21/ -u ftpuser','curl -T pogodba.txt -u ftpuser ftp://192.168.50.21/','curl -u ftpuser -T pogodba.txt ftp://192.168.50.21/']],
[H('lin-db01'),'Preveri, da je datoteka res na lin-db01: izpiši vsebino /srv/ftp s podrobnostmi.','ls -l /srv/ftp'])
]},

{id:'l22-vpn',title:'2022 · OpenVPN za agente',dev:['lin-proxy01 .21'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop B; imena, domena in naslovi so iz tega trenerja. Ukazi so po uradni dokumentaciji, na virtualki še niso preizkušeni.','Agent se poveže od doma in dobi naslov iz omrežja VPN 10.8.0.0/24. Strežnik je v tem omrežju vedno prvi naslov, 10.8.0.1.','Strežnik in vsak agent imata svoj certifikat istega overitelja. Ko agent odide, prekličeš samo njegovega.','tls-crypt s skupnim ključem skrije in zaščiti že začetek povezave: kdor ključa nima, odgovora sploh ne dobi.','push odjemalcu pošlje pot do omrežja podjetja in strežnik DNS.','Strežniki v 192.168.50.0/24 morajo poznati pot nazaj do 10.8.0.0/24 prek 192.168.50.21, na lin-proxy01 pa mora biti vklopljeno posredovanje.'],
ref:`apt install -y openvpn easy-rsa
make-cadir /etc/openvpn/easy-rsa
cd /etc/openvpn/easy-rsa
./easyrsa init-pki
./easyrsa build-ca nopass
./easyrsa build-server-full server nopass
./easyrsa build-client-full agent1 nopass
cp pki/ca.crt pki/issued/server.crt pki/private/server.key /etc/openvpn/server/
openvpn --genkey tls-crypt /etc/openvpn/server/ta.key
# /etc/openvpn/server/server.conf
port 1194
proto udp
dev tun
ca ca.crt
cert server.crt
key server.key
dh none
tls-crypt ta.key
topology subnet
server 10.8.0.0 255.255.255.0
push "route 192.168.50.0 255.255.255.0"
push "dhcp-option DNS 10.8.0.1"
keepalive 10 120
# /etc/sysctl.d/99-vpn.conf
net.ipv4.ip_forward=1
sysctl --system
systemctl enable --now openvpn-server@server
ss -ulpn
ip address show tun0`,
verify:['systemctl status openvpn-server@server','ip address show tun0','ss -ulpn'],
steps:[
...S24('Certifikati',
[H('lin-proxy01'),'Namesti OpenVPN in Easy-RSA.',['apt install -y openvpn easy-rsa','apt install openvpn easy-rsa -y','apt install -y easy-rsa openvpn']],
[H('lin-proxy01'),'Pripravi mapo overitelja /etc/openvpn/easy-rsa (z ukazom, ki ga doda paket easy-rsa).','make-cadir /etc/openvpn/easy-rsa'],
[H('lin-proxy01'),'Pojdi v /etc/openvpn/easy-rsa.','cd /etc/openvpn/easy-rsa'],
[H('lin-proxy01'),'Z ./easyrsa začni novo infrastrukturo ključev.','./easyrsa init-pki'],
[H('lin-proxy01'),'Z ./easyrsa ustvari overitelja brez gesla.','./easyrsa build-ca nopass'],
[H('lin-proxy01'),'Z ./easyrsa ustvari certifikat in ključ strežnika z imenom server, brez gesla.','./easyrsa build-server-full server nopass'],
[H('lin-proxy01'),'Z ./easyrsa ustvari certifikat in ključ odjemalca agent1, brez gesla.','./easyrsa build-client-full agent1 nopass'],
[H('lin-proxy01'),'Datoteke pki/ca.crt, pki/issued/server.crt in pki/private/server.key kopiraj v /etc/openvpn/server/ (v tem vrstnem redu).','cp pki/ca.crt pki/issued/server.crt pki/private/server.key /etc/openvpn/server/'],
[H('lin-proxy01'),'Ustvari skupni ključ vrste tls-crypt v /etc/openvpn/server/ta.key.','openvpn --genkey tls-crypt /etc/openvpn/server/ta.key']),
...S24('Strežnik',
[F('/etc/openvpn/server/server.conf'),'Strežnik posluša na vratih 1194.','port 1194',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Uporabi protokol UDP.','proto udp',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Uporabi usmerjan tunel (tun).','dev tun',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Certifikat overitelja je ca.crt.','ca ca.crt',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Certifikat strežnika je server.crt.','cert server.crt',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Ključ strežnika je server.key.','key server.key',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Namesto datoteke s parametri DH uporabi samo eliptične krivulje.','dh none',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Začetek povezave zaščiti s skupnim ključem ta.key.','tls-crypt ta.key',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Vsi odjemalci naj bodo v enem podomrežju.','topology subnet',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Odjemalcem deli naslove iz 10.8.0.0/24.','server 10.8.0.0 255.255.255.0',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Odjemalcem pošlji pot do omrežja 192.168.50.0/24.','push "route 192.168.50.0 255.255.255.0"',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Odjemalcem pošlji strežnik DNS 10.8.0.1.','push "dhcp-option DNS 10.8.0.1"',null,'txt'],
[F('/etc/openvpn/server/server.conf'),'Živost povezave preverjaj vsakih 10 s, prekini po 120 s.','keepalive 10 120',null,'txt'],
[F('/etc/sysctl.d/99-vpn.conf'),'Trajno vklopi posredovanje paketov IPv4.',['net.ipv4.ip_forward=1','net.ipv4.ip_forward = 1'],null,'txt'],
[H('lin-proxy01'),'Uveljavi vse nastavitve sysctl iz datotek.','sysctl --system'],
[H('lin-proxy01'),'Zaženi strežnik OpenVPN z nastavitvami server.conf, zdaj in ob vsakem zagonu.','systemctl enable --now openvpn-server@server']),
...S24('Preizkus',
[H('lin-proxy01'),'Prikaži vrata UDP, na katerih storitve poslušajo, s številkami in procesi.',['ss -ulpn','ss -ulnp','ss -lunp','ss -tulpn','ss -tulnp']],
[H('lin-proxy01'),'Prikaži naslov vmesnika tun0.',['ip address show tun0','ip addr show tun0','ip a show tun0','ip a s tun0']])
]},

{id:'l22-dns',title:'2022 · DNS z dvema pogledoma',dev:['lin-proxy01 .21'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop B; imena, domena in naslovi so iz tega trenerja. Ukazi so po uradni dokumentaciji, na virtualki še niso preizkušeni.','Isti strežnik na isto vprašanje odgovori različno: agenti in domače omrežje vidijo zapise iz Aktivnega imenika, internet samo javno domeno.','BIND poglede preverja po vrsti, prvi ujemajoči velja. Ozek pogled mora biti zato pred pogledom any.','Ko uporabiš view, morajo biti v pogledih vse cone, tudi privzete. Vrstico include s privzetimi conami zato iz named.conf prestaviš v notranji pogled.','Cona stub hrani samo zapise NS iz glavnega strežnika, za vse drugo ga vpraša. Prenos cele cone ni potreben.','Domene skills.local v javnem DNS ni, zato bi preverjanje DNSSEC njene odgovore zavrnilo (SERVFAIL). Izvzameš jo z validate-except.','Zunanjim rekurzije ne dovoli: odprt strežnik je orodje za napade na druge.'],
ref:`# /etc/bind/named.conf (vrstico zakomentiraj)
//include "/etc/bind/named.conf.default-zones";
# /etc/bind/named.conf.options, v bloku options
validate-except { "skills.local"; };
# /etc/bind/named.conf.local
acl notranji { 127.0.0.0/8; 192.168.50.0/24; 10.8.0.0/24; };
view "notranji" {
    match-clients { notranji; };
    recursion yes;
    include "/etc/bind/named.conf.default-zones";
    zone "skills.local" {
        type stub;
        primaries { 10.1.40.10; };
        file "stub.skills.local";
    };
};
view "zunanji" {
    match-clients { any; };
    recursion no;
    zone "podjetje.si" {
        type primary;
        file "/etc/bind/db.podjetje.si";
    };
};
# /etc/bind/db.podjetje.si
www IN A 198.51.100.21
vpn IN A 198.51.100.21
named-checkconf
named-checkzone podjetje.si /etc/bind/db.podjetje.si
systemctl restart named
dig @192.168.50.21 dc01.skills.local`,
verify:['named-checkconf','dig @192.168.50.21 dc01.skills.local'],
steps:[
...S24('Notranji pogled',
[F('/etc/bind/named.conf'),'Zakomentiraj (//) vrstico, ki vključi /etc/bind/named.conf.default-zones.','//include "/etc/bind/named.conf.default-zones";',null,'txt'],
[F('named.conf.options'),'Za domeno skills.local izklopi preverjanje DNSSEC, ker je v javnem DNS ni.','validate-except { "skills.local"; };',null,'txt'],
[F('named.conf.local'),'Ustvari seznam notranji: 127.0.0.0/8, 192.168.50.0/24 in 10.8.0.0/24 (v eni vrstici, v tem vrstnem redu).','acl notranji { 127.0.0.0/8; 192.168.50.0/24; 10.8.0.0/24; };',null,'txt'],
[F('named.conf.local'),'Začni pogled notranji.','view "notranji" {',null,'txt'],
[F('named.conf.local'),'Pogled velja za odjemalce s seznama notranji.','match-clients { notranji; };',null,'txt'],
[F('named.conf.local'),'V tem pogledu dovoli rekurzijo.','recursion yes;',null,'txt'],
[F('named.conf.local'),'V pogled vključi privzete cone iz /etc/bind/named.conf.default-zones.','include "/etc/bind/named.conf.default-zones";',null,'txt'],
[F('named.conf.local'),'Začni cono skills.local.','zone "skills.local" {',null,'txt'],
[F('named.conf.local'),'Cona hrani samo podatek, kateri strežniki so zanjo pristojni.','type stub;',null,'txt'],
[F('named.conf.local'),'Glavni strežnik cone je DC01 (10.1.40.10).',['primaries { 10.1.40.10; };','masters { 10.1.40.10; };'],null,'txt'],
[F('named.conf.local'),'Datoteka cone je stub.skills.local.','file "stub.skills.local";',null,'txt']),
...S24('Zunanji pogled',
[F('named.conf.local'),'Začni pogled zunanji.','view "zunanji" {',null,'txt'],
[F('named.conf.local'),'Pogled velja za vse ostale.','match-clients { any; };',null,'txt'],
[F('named.conf.local'),'V tem pogledu rekurzijo prepovej.','recursion no;',null,'txt'],
[F('named.conf.local'),'Začni cono podjetje.si.','zone "podjetje.si" {',null,'txt'],
[F('named.conf.local'),'Ta strežnik je za cono glavni.',['type primary;','type master;'],null,'txt'],
[F('named.conf.local'),'Datoteka cone je /etc/bind/db.podjetje.si.','file "/etc/bind/db.podjetje.si";',null,'txt'],
[F('db.podjetje.si'),'Dodaj zapis A: www → 198.51.100.21.','www IN A 198.51.100.21',null,'txt'],
[F('db.podjetje.si'),'Dodaj zapis A: vpn → 198.51.100.21.','vpn IN A 198.51.100.21',null,'txt']),
...S24('Preizkus',
[H('lin-proxy01'),'Preveri sintakso nastavitev BIND.','named-checkconf'],
[H('lin-proxy01'),'Preveri cono podjetje.si v /etc/bind/db.podjetje.si.','named-checkzone podjetje.si /etc/bind/db.podjetje.si'],
[H('lin-proxy01'),'Ponovno zaženi BIND.',['systemctl restart named','systemctl restart bind9','systemctl reload named','rndc reload']],
[H('lab-client'),'Vprašaj 192.168.50.21 za dc01.skills.local.',['dig @192.168.50.21 dc01.skills.local','dig dc01.skills.local @192.168.50.21']])
]},

{id:'l-share',title:'NFS, Samba, rsync, cron',dev:['lin-db01','lab-client'],
theory:['NFS: /etc/exports + exportfs -ra. Odjemalec: nfs-common.','Samba: deljenje z Windows; uporabnik mora imeti smbpasswd.','Varnostne kopije: rsync -a (ohrani pravice), --delete za zrcaljenje. Avtomatika s cron.'],
ref:`apt install -y nfs-kernel-server
# /etc/exports
/srv/nfs 192.168.50.0/24(rw,sync,no_subtree_check)
exportfs -ra
# odjemalec
mount -t nfs 192.168.50.11:/srv/nfs /mnt/nfs
apt install -y samba
# /etc/samba/smb.conf
[share]
   path = /srv/share
   read only = no
   valid users = admin
smbpasswd -a admin
testparm
rsync -avz /etc/ admin@192.168.50.12:/backup/lin-db01/etc/
crontab -e
0 2 * * * rsync -a --delete /data/ /backup/data/`,
verify:['exportfs -v','showmount -e 192.168.50.11','smbclient -L //192.168.50.11 -U admin','crontab -l'],
steps:[
[H('lin-db01'),'Namesti NFS strežnik.',['apt install -y nfs-kernel-server','apt install nfs-kernel-server -y']],
[F('/etc/exports'),'Izvozi /srv/nfs za 192.168.50.0/24 (rw, sync, no_subtree_check).','/srv/nfs 192.168.50.0/24(rw,sync,no_subtree_check)',null,'txt'],
[H('lin-db01'),'Ponovno izvozi vse.','exportfs -ra'],
[H('lab-client'),'Priklopi 192.168.50.11:/srv/nfs na /mnt/nfs.',['mount -t nfs 192.168.50.11:/srv/nfs /mnt/nfs','mount 192.168.50.11:/srv/nfs /mnt/nfs']],
[H('lin-db01'),'Dodaj Samba geslo za uporabnika admin.','smbpasswd -a admin'],
[H('lin-db01'),'Preveri smb.conf.','testparm'],
[H('lin-db01'),'Prenesi /etc/ na admin@192.168.50.12:/backup/lin-db01/etc/ (arhiv, verbose, stiskanje).','rsync -avz /etc/ admin@192.168.50.12:/backup/lin-db01/etc/'],
[F('crontab -e'),'Nastavi, da se vsak dan ob 2:00 /data/ zrcali v /backup/data/.','0 2 * * * rsync -a --delete /data/ /backup/data/',null,'txt']
]},

{id:'l-tftp',title:'TFTP strežnik (tftpd-hpa)',dev:['lin-db01 .11 (strežnik)','lab-client .100','DSW-01'],
theory:['TFTP je preprost prenos datotek brez prijave in šifriranja, UDP vrata 69. Uporablja se za konfiguracije in slike IOS mrežnih naprav ter zagon prek omrežja (PXE). Uporabljaj ga samo v upravljavskem omrežju.','--secure zaklene strežnik v mapo TFTP_DIRECTORY (pot v ukazu je ime datoteke, npr. /DSW-01.cfg). --create dovoli nalaganje novih datotek; brez njega mora datoteka na strežniku že obstajati (»File not found«).','Strežnik teče kot uporabnik tftp, zato mora ta imeti pravico pisanja v mapo – sicer »Permission denied«.','Odgovori pridejo z naključnih vrat, ne z 69: v požarnem zidu poleg vrat 69 potrebuješ še pravilo ct state established,related accept.'],
ref:`apt install -y tftpd-hpa tftp-hpa
# /etc/default/tftpd-hpa
TFTP_USERNAME="tftp"
TFTP_DIRECTORY="/srv/tftp"
TFTP_ADDRESS=":69"
TFTP_OPTIONS="--secure --create"
mkdir -p /srv/tftp
chown tftp:tftp /srv/tftp
systemctl restart tftpd-hpa
systemctl enable tftpd-hpa
ss -tulpn
nft add rule inet filter input ip saddr 192.168.50.0/24 udp dport 69 accept
# odjemalec
tftp 192.168.50.11 -c put test.txt
tftp 192.168.50.11 -c get test.txt`,
verify:['systemctl status tftpd-hpa','ss -tulpn','ls -l /srv/tftp'],
steps:[
[H('lin-db01'),'Namesti strežnik in odjemalec TFTP (paketa tftpd-hpa in tftp-hpa).',['apt install -y tftpd-hpa tftp-hpa','apt install tftpd-hpa tftp-hpa -y']],
[F('/etc/default/tftpd-hpa'),'Nastavi mapo strežnika /srv/tftp.','TFTP_DIRECTORY="/srv/tftp"',null,'txt'],
[F('/etc/default/tftpd-hpa'),'Poslušaj na vseh naslovih, vrata 69.','TFTP_ADDRESS=":69"',null,'txt'],
[F('/etc/default/tftpd-hpa'),'Zakleni strežnik v mapo in dovoli nalaganje novih datotek.','TFTP_OPTIONS="--secure --create"','Dve možnosti v skupnih narekovajih.','txt'],
[H('lin-db01'),'Ustvari mapo /srv/tftp.','mkdir -p /srv/tftp'],
[H('lin-db01'),'Lastnik mape /srv/tftp naj bosta uporabnik in skupina tftp.','chown tftp:tftp /srv/tftp'],
[H('lin-db01'),'Ponovno zaženi storitev tftpd-hpa.','systemctl restart tftpd-hpa'],
[H('lin-db01'),'Nastavi, da se storitev zažene ob zagonu.',['systemctl enable tftpd-hpa','systemctl enable --now tftpd-hpa']],
[H('lin-db01'),'Preveri, ali strežnik posluša na UDP 69 (vsa vrata s procesi).',['ss -tulpn','ss -tulnp']],
[H('lin-db01'),'V nftables (tabela inet filter, veriga input) dovoli UDP 69 iz 192.168.50.0/24.','nft add rule inet filter input ip saddr 192.168.50.0/24 udp dport 69 accept'],
[H('lab-client'),'Naloži test.txt na strežnik 192.168.50.11.','tftp 192.168.50.11 -c put test.txt'],
[H('lab-client'),'Prenesi test.txt s strežnika 192.168.50.11.','tftp 192.168.50.11 -c get test.txt'],
['DSW-01#','Na stikalu DSW-01 shrani konfiguracijo na ta strežnik v datoteko DSW-01.cfg (en ukaz).','copy running-config tftp://192.168.50.11/DSW-01.cfg','Naslov datoteke: tftp://strežnik/ime.','ios']
]},

{id:'l-ad',title:'Linux v AD domeno (realmd/sssd)',dev:['Debian strežnik','DC01'],
theory:['Paketi: realmd, sssd, sssd-tools, adcli, krb5-user, samba-common-bin, packagekit.','DNS na Linuxu mora kazati na DC (najde _ldap SRV zapise).','realm permit omeji prijavo na skupine. Domača mapa: pam-auth-update --enable mkhomedir.','Sudo za AD skupino: datoteka v /etc/sudoers.d/.'],
ref:`apt install -y realmd sssd sssd-tools adcli krb5-user samba-common-bin packagekit
realm discover skills.local
realm join -U Administrator skills.local
pam-auth-update --enable mkhomedir
realm permit -g lin_sudo_users lin_normal_users
# /etc/sudoers.d/ad
%lin_sudo_users@skills.local ALL=(ALL) ALL
id janez.novak@skills.local`,
verify:['realm list','id janez.novak@skills.local','getent passwd janez.novak@skills.local'],
steps:[
[H('lin-db01'),'Poišči domeno skills.local.','realm discover skills.local'],
[H('lin-db01'),'Pridruži se domeni kot Administrator.','realm join -U Administrator skills.local'],
[H('lin-db01'),'Samodejno ustvari domače mape ob prijavi.','pam-auth-update --enable mkhomedir'],
[H('lin-db01'),'Dovoli prijavo samo skupinama lin_sudo_users in lin_normal_users.','realm permit -g lin_sudo_users lin_normal_users'],
[F('/etc/sudoers.d/ad'),'Daj skupini lin_sudo_users@skills.local vse sudo pravice.','%lin_sudo_users@skills.local ALL=(ALL) ALL',null,'txt'],
[H('lin-db01'),'Preveri uporabnika janez.novak@skills.local.','id janez.novak@skills.local']
]},

{id:'l-diag',title:'Storitve in diagnostika',dev:['vsi'],
theory:['systemctl enable --now = ob zagonu + takoj.','journalctl -u <storitev> -e za zadnje napake.','ss -tulpn: kaj posluša na katerih vratih.','chrony za NTP: chronyc sources.'],
ref:`systemctl status named
systemctl enable --now chrony
journalctl -u mariadb -e
ss -tulpn
ip -br a
chronyc sources
timedatectl
df -h
free -h`,
verify:[],
steps:[
[H('lin-db01'),'Prikaži stanje storitve mariadb.','systemctl status mariadb'],
[H('lin-db01'),'Prikaži zadnje vnose dnevnika za mariadb (skoči na konec).','journalctl -u mariadb -e'],
[H('lin-db01'),'Prikaži vrata, ki poslušajo (TCP+UDP, procesi, številke).',['ss -tulpn','ss -tulnp','ss -tlnpu']],
[H('lin-db01'),'Prikaži kratek pregled IP naslovov.','ip -br a'],
[H('lin-db01'),'Omogoči in zaženi chrony.','systemctl enable --now chrony'],
[H('lin-db01'),'Prikaži NTP vire.','chronyc sources'],
[H('lin-db01'),'Prikaži zasedenost diskov (berljivo).','df -h']
]}
]});
})();
