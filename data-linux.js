/* Modul B – Linux (Debian 13 "trixie", lab.local, 192.168.50.0/24). [poziv, naloga, odgovor(i), namig, način] */
(function(){
const H=h=>'root@'+h+':~#';
const F=f=>f+' ›';
const V='service_vault@lin-node2:~$';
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
[H('lin-node2'),'Ustvari verigo output (filter, hook output, prioriteta 0, privzeto accept).',"nft add chain inet filter output '{ type filter hook output priority 0 ; policy accept ; }'",'Najprej enako kot na node1: namesti nftables in ustvari tabelo inet filter.'],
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

{id:'l24-zabbix',title:'2024 · Zabbix v Podmanu (še ni preizkušeno)',dev:['lin-node1 .111'],
theory:['NALOGA ŠE NI KONČANA – ukazi so pripravljeni po navodilih naloge (uradni Zabbix zabojniki), v šoli še niso preizkušeni.','Slike so na ISO 3rd_party: mysql, zabbix-java-gateway, zabbix-server-mysql, zabbix-web-nginx-mysql → kopiraj v /var/zabbix/ in uvozi s podman load. Točna imena in oznake preveri s podman images.','Omrežje zabbix-net: 172.20.0.0/16, naslovi zabojnikov iz 172.20.240.0/20.','Vrstni red zagona: mysql-server → zabbix-java-gateway → zabbix-server-mysql → zabbix-web-nginx-mysql. Spletni vmesnik: http://10.1.40.111 (Admin / zabbix).','h) SNMP: v spletnem vmesniku Data collection → Hosts → Create host, vmesnik SNMP (na nadzorovanem strežniku mora teči snmpd).'],
ref:`mkdir -p /mnt/3rd
mount -a
apt install -y podman
mkdir -p /var/zabbix
cp /mnt/3rd/*.tar /var/zabbix/
podman load -i /var/zabbix/mysql.tar
podman load -i /var/zabbix/zabbix-java-gateway.tar
podman load -i /var/zabbix/zabbix-server-mysql.tar
podman load -i /var/zabbix/zabbix-web-nginx-mysql.tar
podman images
podman network create --subnet 172.20.0.0/16 --ip-range 172.20.240.0/20 zabbix-net
podman ps`,
verify:['podman ps','curl -I http://localhost'],
steps:[
[H('lin-node1'),'Ustvari mapo /mnt/3rd.','mkdir -p /mnt/3rd'],
[F('/etc/fstab'),'Trajno priklopi /dev/sr1 (ISO 3rd_party) na /mnt/3rd samo za branje, nofail.','/dev/sr1 /mnt/3rd iso9660 defaults,ro,nofail 0 0',null,'txt'],
[H('lin-node1'),'Priklopi vse iz fstab.','mount -a'],
[H('lin-node1'),'Namesti Podman.',['apt install -y podman','apt install podman']],
[H('lin-node1'),'Ustvari mapo /var/zabbix.','mkdir -p /var/zabbix'],
[H('lin-node1'),'Kopiraj vse .tar slike z /mnt/3rd v /var/zabbix/.','cp /mnt/3rd/*.tar /var/zabbix/'],
[H('lin-node1'),'Uvozi sliko /var/zabbix/mysql.tar.','podman load -i /var/zabbix/mysql.tar','Enako še za zabbix-java-gateway.tar, zabbix-server-mysql.tar in zabbix-web-nginx-mysql.tar.'],
[H('lin-node1'),'Prikaži uvožene slike (imena in oznake).','podman images'],
[H('lin-node1'),'Ustvari omrežje zabbix-net 172.20.0.0/16 z obsegom 172.20.240.0/20.','podman network create --subnet 172.20.0.0/16 --ip-range 172.20.240.0/20 zabbix-net'],
[H('lin-node1'),'Zaženi mysql-server (mysql:8.0) v zabbix-net: baza zabbix, uporabnik zabbix/zabbix_pwd, root geslo root_pwd.','podman run -d --name mysql-server --network zabbix-net -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_PASSWORD=zabbix_pwd -e MYSQL_ROOT_PASSWORD=root_pwd mysql:8.0'],
[H('lin-node1'),'Zaženi zabbix-java-gateway v zabbix-net.','podman run -d --name zabbix-java-gateway --network zabbix-net zabbix/zabbix-java-gateway:latest'],
[H('lin-node1'),'Zaženi zabbix-server-mysql v zabbix-net: baza na mysql-server, java gateway zabbix-java-gateway, vrata 10051.','podman run -d --name zabbix-server-mysql --network zabbix-net -e DB_SERVER_HOST=mysql-server -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_PASSWORD=zabbix_pwd -e ZBX_JAVAGATEWAY=zabbix-java-gateway -p 10051:10051 zabbix/zabbix-server-mysql:latest'],
[H('lin-node1'),'Zaženi zabbix-web-nginx-mysql v zabbix-net: strežnik zabbix-server-mysql, baza na mysql-server, vrata 80 → 8080.','podman run -d --name zabbix-web-nginx-mysql --network zabbix-net -e ZBX_SERVER_HOST=zabbix-server-mysql -e DB_SERVER_HOST=mysql-server -e MYSQL_DATABASE=zabbix -e MYSQL_USER=zabbix -e MYSQL_PASSWORD=zabbix_pwd -p 80:8080 zabbix/zabbix-web-nginx-mysql:latest'],
[H('lin-node1'),'Prikaži delujoče zabojnike.','podman ps'],
[H('lin-node1'),'Preveri spletni vmesnik na http://localhost.','curl -I http://localhost']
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
[F('/etc/default/tftpd-hpa'),'Zakleni strežnik v mapo in dovoli nalaganje novih datotek.','TFTP_OPTIONS="--secure --create"','Dve možnosti: --secure in --create.','txt'],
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
