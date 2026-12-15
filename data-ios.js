/* Pomoč »?« kot na pravem Cisco IOS / IOS-XE (Catalyst 9000, ISR 4000).
   IOSHELP[način] = besedilo: vrstica »@pot« začne seznam za to pot (prazna = prva beseda), nato »beseda|opis«.
   Pot so polne ključne besede in nadomestki (A.B.C.D, WORD, <1-99> …), npr. »@ip route A.B.C.D«.
   Načini so kot ctxOf v app.js; router in router-af imata še protokol: router:ospf, router:eigrp (številka AS),
   router:eigrpn (imenovani EIGRP), router:bgp, router-af:eigrpn, router-af:bgp.
   Seznami se združijo z ukazi iz vaj (app.js, options). */
(function(){
const IF=`Auto-Template|Auto-Template interface
FastEthernet|FastEthernet IEEE 802.3
GigabitEthernet|GigabitEthernet IEEE 802.3z
TenGigabitEthernet|Ten Gigabit Ethernet
Loopback|Loopback interface
Null|Null interface
Port-channel|Ethernet Channel of interfaces
Tunnel|Tunnel interface
Vlan|Catalyst Vlans`;
const PROTO=`<0-255>|An IP protocol number
ahp|Authentication Header Protocol
eigrp|Cisco's EIGRP routing protocol
esp|Encapsulation Security Payload
gre|Cisco's GRE tunneling
icmp|Internet Control Message Protocol
igmp|Internet Gateway Message Protocol
ip|Any Internet Protocol
ipinip|IP in IP tunneling
nos|KA9Q NOS compatible IP over IP tunneling
object-group|Service object group
ospf|OSPF routing protocol
pcp|Payload Compression Protocol
pim|Protocol Independent Multicast
tcp|Transmission Control Protocol
udp|User Datagram Protocol`;
const SRC=`A.B.C.D|Source address
any|Any source host
host|A single source host
object-group|Source network object group`;
const NO_IF_RANGE='';
window.IOSHELP={
exec:`@
access-enable|Create a temporary Access-List entry
archive|manage archive files
cd|Change current directory
clear|Reset functions
clock|Manage the system clock
configure|Enter configuration mode
connect|Open a terminal connection
copy|Copy from one file to another
debug|Debugging functions (see also 'undebug')
delete|Delete a file
dir|List files on a filesystem
disable|Turn off privileged commands
disconnect|Disconnect an existing network connection
enable|Turn on privileged commands
erase|Erase a filesystem
exit|Exit from the EXEC
help|Description of the interactive help system
logout|Exit from the EXEC
mkdir|Create new directory
more|Display the contents of a file
no|Disable debugging functions
ping|Send echo messages
reload|Halt and perform a cold restart
rename|Rename a file
resume|Resume an active network connection
rmdir|Remove existing directory
send|Send a message to other tty lines
setup|Run the SETUP command facility
show|Show running system information
ssh|Open a secure shell client connection
telnet|Open a telnet connection
terminal|Set terminal line parameters
test|Test subsystems, memory, and interfaces
traceroute|Trace route to destination
undebug|Disable debugging functions (see also 'debug')
verify|Verify a file
vtp|Configure global VTP state
write|Write running configuration to memory, network, or terminal
@configure
confirm|Confirm replacement of running-config with a new config file
memory|Configure from NV memory
network|Configure from a TFTP network host
overwrite-network|Overwrite NV memory from TFTP network host
replace|Replace the running-config with a new config file
revert|Parameters for reverting the configuration
terminal|Configure from the terminal
<cr>|<cr>
@copy
flash:|Copy from flash: file system
ftp:|Copy from ftp: file system
http:|Copy from http: file system
https:|Copy from https: file system
null:|Copy from null: file system
nvram:|Copy from nvram: file system
running-config|Copy from current system configuration
scp:|Copy from scp: file system
startup-config|Copy from startup configuration
system:|Copy from system: file system
tftp:|Copy from tftp: file system
usbflash0:|Copy from usbflash0: file system
@copy running-config
flash:|Copy to flash: file system
ftp:|Copy to ftp: file system
nvram:|Copy to nvram: file system
running-config|Update (merge with) current system configuration
scp:|Copy to scp: file system
startup-config|Copy to startup configuration
tftp:|Copy to tftp: file system
@write
erase|Erase NV memory
memory|Write to NV memory
network|Write to network TFTP server
terminal|Write to terminal
<cr>|<cr>
@ping
WORD|Ping destination address or hostname
ip|IP echo
ipv6|IPv6 echo
vrf|Select VPN Routing/Forwarding instance
<cr>|<cr>
@traceroute
WORD|Trace route to destination address or hostname
ip|IP Trace
ipv6|IPv6 trace
vrf|Select VPN Routing/Forwarding instance
<cr>|<cr>
@vtp
primary|Make this device the primary server
@vtp primary
force|Overwrite the configuration of conflicting devices
mst|Make device primary for MST feature
vlan|Make device primary for VLAN feature
<cr>|<cr>
@undebug
aaa|AAA Authentication, Authorization and Accounting
all|Disable all debugging
arp|IP ARP and HP Probe transactions
bfd|BFD protocol
crypto|Cryptographic subsystem
eigrp|EIGRP Protocol information
ip|IP information
ipv6|IPv6 information
ntp|NTP information
spanning-tree|Spanning tree debugging
standby|Hot standby protocol
vrrp|VRRP information
@debug
aaa|AAA Authentication, Authorization and Accounting
all|Enable all debugging
arp|IP ARP and HP Probe transactions
bfd|BFD protocol
crypto|Cryptographic subsystem
eigrp|EIGRP Protocol information
etherchannel|EtherChannel/PAgP Shim debugging
ip|IP information
ipv6|IPv6 information
lacp|Port channel LACP debugging
ntp|NTP information
spanning-tree|Spanning tree debugging
standby|Hot standby protocol
vrrp|VRRP information
@show
aaa|Show AAA values
access-lists|List access lists
archive|Archive functions
arp|ARP table
bfd|BFD protocol info
bgp|BGP information
boot|show boot attributes
cdp|CDP information
clock|Display the system clock
controllers|Interface controller status
crypto|Encryption module
debugging|State of each debugging option
dhcp|Dynamic Host Configuration Protocol status
dot1x|Dot1x information
environment|Environmental monitor statistics
errdisable|Error disable
etherchannel|EtherChannel information
flash:|display information about flash: file system
history|Display the session command history
hosts|IP domain-name, lookup style, nameservers, and host table
interfaces|Interface status and configuration
inventory|Show the physical inventory
ip|IP information
ipv6|IPv6 information
key|Key information
lacp|LACP information
license|Show license information
line|TTY line information
lldp|LLDP information
logging|Show the contents of logging buffers
mac|MAC configuration
memory|Memory statistics
ntp|Network time protocol
pagp|Port channel information
port-security|Show secure port information
privilege|Show current privilege level
processes|Active process statistics
protocols|Active network routing protocols
running-config|Current operating configuration
sessions|Information about Telnet connections
snmp|snmp statistics
spanning-tree|Spanning tree topology
ssh|Status of SSH server connections
standby|Hot standby protocol information
startup-config|Contents of startup configuration
storm-control|Show storm control configuration
tech-support|Show system information for Tech-Support
track|Tracking information
users|Display information about terminal lines
version|System hardware and software status
vlan|VTP VLAN status
vrrp|VRRP information
vtp|VTP information
@show ip
access-lists|List IP access lists
arp|IP ARP table
bgp|BGP information
cef|Cisco Express Forwarding
dhcp|Show items in the DHCP database
eigrp|IP-EIGRP show commands
http|HTTP information
interface|IP interface status and configuration
nat|IP NAT information
ospf|OSPF information
protocols|IP routing protocol process parameters and statistics
route|IP routing table
sla|IPSLA information
sockets|Open IP sockets
ssh|Information on SSH
traffic|IP protocol statistics
vrf|VPN Routing/Forwarding instance information
@show ip ospf
<1-65535>|Process ID number
border-routers|Border and Boundary Router Information
database|Database summary
interface|Interface information
neighbor|Neighbor list
request-list|Link state request list
retransmission-list|Link state retransmission list
rib|Routing Information Base (RIB)
statistics|Various OSPF Statistics
summary-address|Summary-address redistribution Information
traffic|Traffic related statistics
virtual-links|Virtual link information
|
<cr>|<cr>
@show ip ospf interface
brief|Brief summary of OSPF interfaces
${IF}
|Output modifiers
<cr>|<cr>
@show ip ospf neighbor
detail|detail of all neighbors
${IF}
Hostname or A.B.C.D|Neighbor ID
|Output modifiers
<cr>|<cr>
@show ip eigrp
accounting|IP-EIGRP Accounting
events|IP-EIGRP Events
interfaces|IP-EIGRP interfaces
neighbors|IP-EIGRP neighbors
timers|IP-EIGRP Timers
topology|IP-EIGRP Topology Table
traffic|IP-EIGRP Traffic Statistics
vrf|Select a VPN Routing/Forwarding instance
@show ip bgp
A.B.C.D|Network in the BGP routing table to display
all|All address families
ipv4|Address family
neighbors|Detailed information on TCP and BGP neighbor connections
summary|Summary of BGP neighbor status
|Output modifiers
<cr>|<cr>
@show ip interface
brief|Brief summary of IP status and configuration
${IF}
|Output modifiers
<cr>|<cr>
@show ip route
Hostname or A.B.C.D|Network to display information about or hostname
bgp|Border Gateway Protocol (BGP)
connected|Connected
eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
ospf|Open Shortest Path First (OSPF)
static|Static routes
summary|Summary of all routes
vrf|Display routes from a VPN Routing/Forwarding instance
|Output modifiers
<cr>|<cr>
@show ip nat
statistics|Translation statistics
translations|Translation entries
@show ip dhcp
binding|DHCP address bindings
conflict|DHCP address conflicts
database|DHCP database agents
pool|DHCP pools information
server|Miscellaneous DHCP server information
snooping|DHCP snooping
@show ip ssh
|Output modifiers
<cr>|<cr>
@show ipv6
access-list|Summary of access lists
dhcp|IPv6 DHCP
eigrp|Show IPv6 EIGRP
interface|IPv6 interface status and configuration
neighbors|Show IPv6 neighbor cache entries
ospf|OSPF information
protocols|IPv6 Routing Protocols
route|Show IPv6 route table entries
routers|Show local IPv6 routers
@show ipv6 interface
brief|Brief summary of IPv6 status and configuration
${IF}
|Output modifiers
<cr>|<cr>
@show interfaces
${IF}
accounting|Show interface accounting
counters|Show interface counters
description|Show interface description
status|Show interface line status
summary|Show interface summary
switchport|Show interface switchport information
trunk|Show interface trunk information
|Output modifiers
<cr>|<cr>
@show spanning-tree
active|Report on active interfaces only
blockedports|Show blocked ports
bridge|Status and configuration of this bridge
detail|Detailed information
inconsistentports|Show inconsistent ports
interface|Spanning Tree interface status and configuration
mst|Multiple spanning trees
root|Status and configuration of the root bridge
summary|Summary of port states
vlan|VLAN Switch Spanning Trees
|Output modifiers
<cr>|<cr>
@show spanning-tree vlan
WORD|vlan range, example: 1,3-5,7,9-11
@show spanning-tree mst
WORD|MST instance range, example: 0-3,5,7-9
configuration|Display region configuration
detail|Detailed information
interface|Interface MST information
|Output modifiers
<cr>|<cr>
@show etherchannel
<1-128>|Channel group number
detail|Detail information
load-balance|Load-balance/frame-distribution scheme among ports in port-channel
port|Port information
port-channel|Port-channel information
protocol|protocol enabled
summary|One-line summary per channel-group
@show vlan
brief|VTP all VLAN status in brief
id|VTP VLAN status by VLAN id
name|VTP VLAN status by VLAN name
summary|VLAN summary information
|Output modifiers
<cr>|<cr>
@show vtp
counters|VTP statistics
devices|VTP device information
interface|VTP interface status and configuration
password|VTP password
status|VTP domain status
@show standby
${IF}
all|Include groups in disabled state
brief|Brief output
neighbors|HSRP neighbors
redirect|HSRP ICMP redirect information
|Output modifiers
<cr>|<cr>
@show vrrp
${IF}
all|Include groups in disabled state
brief|Brief output
statistics|VRRP statistics
|Output modifiers
<cr>|<cr>
@show crypto
ikev2|Shows ikev2 information
ipsec|Show IPSEC policy information
isakmp|Show ISAKMP
key|Show long term public keys
map|Crypto maps
pki|Public Key components
session|crypto session
@show crypto ipsec
sa|IPSEC SA table
profile|Show ipsec profile information
transform-set|Crypto transform sets
@show crypto ikev2
policy|Show policies
profile|Show profiles
proposal|Show proposals
sa|Shows ikev2 SAs
session|Shows ikev2 active session
@show running-config
all|Configuration with defaults
brief|configuration without certificate data
interface|Show interface configuration
partition|Configuration corresponding a partition
view|View options
|Output modifiers
<cr>|<cr>
@show ntp
associations|NTP associations
config|NTP config
status|NTP status
@show bfd
drops|Show BFD packets dropped
neighbors|BFD neighbors
summary|BFD summary
@show port-security
address|Show secure address
interface|Show secure interface
|Output modifiers
<cr>|<cr>
`,
config:`@
aaa|Authentication, Authorization and Accounting.
access-list|Add an access list entry
alias|Create command alias
archive|Archive the configuration
arp|Set a static ARP entry
banner|Define a login banner
bfd|BFD configuration commands
boot|Modify system boot parameters
cdp|Global CDP configuration subcommands
class-map|Configure CPL Class Map
clock|Configure time-of-day clock
config-register|Define the configuration register
crypto|Encryption module
default|Set a command to its defaults
do|To run exec commands in config mode
dot1x|IEEE 802.1X Global Configuration Commands
enable|Modify enable password parameters
end|Exit from configure mode
errdisable|Error disable
event|Event related configuration commands
exit|Exit from configure mode
fhrp|Configure First Hop Redundancy Protocol (FHRP)
help|Description of the interactive help system
hostname|Set system's network name
interface|Select an interface to configure
ip|Global IP configuration subcommands
ipv6|Global IPv6 configuration commands
key|Key management
lacp|LACP configuration
license|Configure license features
line|Configure a terminal line
lldp|Global LLDP configuration subcommands
logging|Modify message logging facilities
login|Enable secure login checking
mac|Global MAC configuration subcommands
monitor|Monitoring different system events
no|Negate a command or set its defaults
ntp|Configure NTP
parser|Configure parser
policy-map|Configure QoS Policy Map
port-channel|EtherChannel configuration
privilege|Command privilege parameters
redundancy|Enter redundancy mode
route-map|Create route-map or enter route-map command mode
router|Enable a routing process
sdm|Switch database management
service|Modify use of network based services
snmp-server|Modify SNMP engine parameters
spanning-tree|Spanning Tree Subsystem
template|Template configuration
track|Object Tracking configuration commands
udld|Configure global UDLD setting
username|Establish User Name Authentication
vlan|VLAN commands
vrf|VRF commands
vtp|Configure global VTP state
@hostname
WORD|This system's network name
@interface
${IF}
range|interface range command
@line
<0-16>|First Line number
aux|Auxiliary line
console|Primary terminal line
vty|Virtual terminal
@line vty
<0-15>|First Line number
@line vty <0-15>
<1-15>|Last Line number
<cr>|<cr>
@line console
<0-0>|First Line number
@router
bgp|Border Gateway Protocol (BGP)
eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
isis|ISO IS-IS
iso-igrp|IGRP for OSI networks
lisp|Locator/ID Separation Protocol
mobile|Mobile routes
odr|On Demand stub Routes
ospf|Open Shortest Path First (OSPF)
ospfv3|OSPFv3
rip|Routing Information Protocol (RIP)
@router ospf
<1-65535>|Process ID
@router eigrp
<1-65535>|Autonomous System
WORD|EIGRP Virtual-Instance Name
@router bgp
<1-4294967295>|Autonomous system number
<1.0-XX.YY>|Autonomous system number
@ip
access-list|Named access list
admission|Network Admission Control (NAC)
arp|IP ARP global configuration
as-path|BGP autonomous system path filter
cef|Cisco Express Forwarding
community-list|Add a community list entry
default-gateway|Specify default gateway (if not routing IP)
dhcp|Configure DHCP server and relay parameters
domain|IP DNS Resolver
domain-lookup|Enable IP Domain Name System hostname translation
domain-name|Define the default domain name
forward-protocol|Controls forwarding of physical and directed IP broadcasts
ftp|FTP configuration commands
host|Add an entry to the ip hostname table
http|HTTP server configuration
icmp|ICMP options
igmp|IGMP global configuration
local|Specify local options
multicast-routing|Enable IP multicast forwarding
name-server|Specify address of name server to use
nat|NAT configuration commands
prefix-list|Build a prefix list
radius|RADIUS configuration commands
route|Establish static routes
routing|Enable IP routing
scp|Scp commands
sla|IP Service Level Agreement
source-route|Process packets with source routing header options
ssh|Configure ssh options
tcp|Global TCP parameters
tftp|tftp configuration commands
vrf|Configure an IP VPN Routing/Forwarding instance
@ip domain
list|Domain name to complete unqualified host names.
lookup|Enable IP Domain Name System hostname translation
multiple-lookup|Enable multiple domain name lookups
name|Define the default domain name
retry|Specify number of retries
timeout|Specify timeout
@ip domain name
WORD|Default domain name
vrf|Specify VRF
@ip ssh
authentication-retries|Specify number of authentication retries
break-string|break-string
dh|Diffie-Hellman
dscp|IP DSCP value for SSH traffic
logging|Configure logging for SSH
maxstartups|Maximum concurrent sessions allowed
port|Starting (or only) Port number to listen on
pubkey-chain|pubkey-chain
rsa|Configure RSA keypair name for SSH
server|Configure server options
source-interface|Specify interface for source address in SSH connections
stricthostkeycheck|Enable SSH Server Authentication
time-out|Specify SSH time-out interval
version|Specify protocol version supported
@ip ssh version
<1-2>|Protocol version
@ip route
A.B.C.D|Destination prefix
profile|Enable IP routing table profile
static|Allow static routes
vrf|Configure static route for a VPN Routing/Forwarding instance
@ip route A.B.C.D
A.B.C.D|Destination prefix mask
@ip route A.B.C.D A.B.C.D
A.B.C.D|Forwarding router's address
${IF}
dhcp|Default gateway obtained from DHCP
@ip nat
inside|Inside address translation
log|NAT logging
outside|Outside address translation
pool|Define pool of addresses
service|Special translation for application using non-standard port
translation|NAT translation entry configuration
@ip nat inside
destination|Destination address translation
source|Source address translation
@ip nat inside source
list|Specify access list describing local addresses
route-map|Specify route-map
static|Specify static local->global mapping
@ip nat pool
WORD|Pool name
@ip dhcp
bootp|BOOTP specific configuration
conflict|DHCP address conflict parameters
database|Configure DHCP database agents
excluded-address|Prevent DHCP from assigning certain addresses
ping|Specify ping parameters used by DHCP
pool|Configure DHCP address pools
relay|DHCP relay agent parameters
snooping|DHCP Snooping
use|Configure use of information for DHCP Server
@ip dhcp excluded-address
A.B.C.D|Low IP address
vrf|VPN Routing/Forwarding instance
@ip dhcp pool
WORD|Pool name
@ip dhcp snooping
database|DHCP snooping database agent
information|DHCP Snooping information
verify|DHCP snooping verify
vlan|DHCP Snooping vlan
<cr>|<cr>
@ip access-list
extended|Extended Access List
helper|Access List acts on helper-address
log-update|Control access list log updates
logging|Control access list logging
persistent|enable persistency across reload
resequence|Resequence Access List
role-based|Role-based Access List
standard|Standard Access List
@ip access-list standard
<1-99>|Standard IP access-list number
<1300-1999>|Standard IP access-list number (expanded range)
WORD|Access-list name
@ip access-list extended
<100-199>|Extended IP access-list number
<2000-2699>|Extended IP access-list number (expanded range)
WORD|Access-list name
@ipv6
access-list|Configure access lists
cef|Cisco Express Forwarding for IPv6
dhcp|Configure IPv6 DHCP
general-prefix|Configure a general IPv6 prefix
hop-limit|Configure hop count limit
host|Configure static hostnames
icmp|Configure ICMP parameters
local|Specify local options
multicast-routing|Enable IPv6 multicast
nd|Configure IPv6 ND
neighbor|Neighbor
prefix-list|Build a prefix list
route|Configure static routes
router|Enable an IPV6 routing process
source-route|Process packets with source routing header options
unicast-routing|Enable unicast routing
@ipv6 route
X:X:X:X::X/<0-128>|IPv6 prefix
static|Allow static routes
vrf|Configure static route for a VPN Routing/Forwarding instance
@ipv6 router
eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
ospf|Open Shortest Path First (OSPF)
rip|IPv6 Routing Information Protocol
@ipv6 router ospf
<1-65535>|Process ID
@spanning-tree
backbonefast|Enable BackboneFast Feature
bridge|STP Bridge Assurance
etherchannel|Spanning tree etherchannel specific configuration
extend|Spanning Tree 802.1t extensions
logging|Enable Spanning tree logging
loopguard|Spanning tree loopguard options
mode|Spanning tree operating mode
mst|Multiple spanning tree configuration
pathcost|Spanning tree pathcost options
portfast|Spanning tree portfast options
uplinkfast|Enable UplinkFast Feature
vlan|VLAN Switch Spanning Tree
@spanning-tree mode
mst|Multiple spanning tree mode
pvst|Per-Vlan spanning tree mode
rapid-pvst|Per-Vlan rapid spanning tree mode
@spanning-tree vlan
WORD|vlan range, example: 1,3-5,7,9-11
@spanning-tree vlan WORD
forward-time|Set the forward delay for the spanning tree
hello-time|Set the hello interval for the spanning tree
max-age|Set the max age interval for the spanning tree
priority|Set the bridge priority for the spanning tree
root|Configure switch as root
<cr>|<cr>
@spanning-tree vlan WORD root
primary|Configure this switch as primary root for this spanning tree
secondary|Configure switch as secondary root
@spanning-tree vlan WORD priority
<0-61440>|bridge priority in increments of 4096
@spanning-tree mst
WORD|MST instance range, example: 0-3,5,7-9
configuration|Enter MST configuration submode
forward-time|Set the forward delay for the spanning tree
hello-time|Set the hello interval for the spanning tree
max-age|Set the max age interval for the spanning tree
max-hops|Set the max hops value for the spanning tree
simulate|Enable pvst simulation
@spanning-tree mst WORD
priority|Set the bridge priority for the spanning tree
root|Configure switch as root
@spanning-tree mst WORD priority
<0-61440>|bridge priority in increments of 4096
@spanning-tree portfast
bpdufilter|Enable portfast bdpu filter on this switch
bpduguard|Enable portfast bpdu guard on this switch
default|Enable portfast by default on all access ports
edge|Enable portfast edge on this switch
network|Enable portfast network on this switch
normal|Enable portfast normal on this switch
@spanning-tree portfast edge
bpdufilter|Enable portfast edge bdpu filter on this switch
bpduguard|Enable portfast edge bpdu guard on this switch
default|Enable portfast edge by default on all access ports
@vlan
WORD|ISL VLAN IDs 1-4094
access-map|Create vlan access-map or enter vlan access-map command mode
configuration|vlan feature configuration mode
dot1q|dot1q parameters
filter|Applies a VLAN Map to a VLAN
group|Create a vlan group
internal|internal VLAN
@vtp
domain|Set the name of the VTP administrative domain.
file|Configure IFS filesystem file where VTP configuration is stored.
interface|Configure interface as the preferred source for the VTP IP updater address.
mode|Configure VTP device mode
password|Set the password for the VTP administrative domain
pruning|Set the administrative domain to permit pruning
version|Set the administrative domain VTP version
@vtp mode
client|Set the device to client mode.
off|Set the device to off mode.
server|Set the device to server mode.
transparent|Set the device to transparent mode.
@vtp version
<1-3>|Set the administrative domain VTP version number
@vtp domain
WORD|The ascii name for the VTP administrative domain.
@vtp password
WORD|The ascii password for the VTP administrative domain.
@username
WORD|User name
@username WORD
access-class|Restrict access by access-class
algorithm-type|Algorithm to use for hashing the plaintext 'secret' for the user
autocommand|Automatically issue a command after the user logs in
callback-dialstring|Callback dialstring
callback-line|Associate a specific line with this callback
callback-rotary|Associate a rotary group with this callback
common-criteria-policy|Enter the common-criteria policy name
dnis|Do not require password when obtained via DNIS
nocallback-verify|Do not require authentication after callback
noescape|Prevent the user from using an escape character
nohangup|Do not disconnect after an automatic command
nopassword|No password is required for the user to log in
one-time|Specify that the username/password is valid for only one time
password|Specify the password for the user
privilege|Set user privilege level
secret|Specify the secret for the user
user-maxlinks|Limit the user's number of inbound links
view|Set view name
<cr>|<cr>
@username WORD privilege
<0-15>|User privilege level
@username WORD privilege <0-15>
access-class|Restrict access by access-class
algorithm-type|Algorithm to use for hashing the plaintext 'secret' for the user
autocommand|Automatically issue a command after the user logs in
common-criteria-policy|Enter the common-criteria policy name
nopassword|No password is required for the user to log in
password|Specify the password for the user
secret|Specify the secret for the user
view|Set view name
<cr>|<cr>
@username WORD secret
0|Specifies an UNENCRYPTED secret will follow
5|Specifies a MD5 HASHED secret will follow
8|Specifies a PBKDF2 HASHED secret will follow
9|Specifies a SCRYPT HASHED secret will follow
LINE|The UNENCRYPTED (cleartext) user secret
@enable
algorithm-type|Algorithm to use for hashing the plaintext 'enable' secret
last-resort|Define enable action if no TACACS servers respond
password|Assign the privileged level password (MAX of 25 characters)
secret|Assign the privileged level secret (MAX of 25 characters)
use-tacacs|Use TACACS to check enable passwords
@enable secret
0|Specifies an UNENCRYPTED password will follow
5|Specifies a MD5 HASHED secret will follow
8|Specifies a PBKDF2 HASHED secret will follow
9|Specifies a SCRYPT HASHED secret will follow
LINE|The UNENCRYPTED (cleartext) 'enable' secret
level|Set exec level password
@service
call-home|Enable call-home service
compress-config|Compress the configuration file
config|TFTP load config files
counters|Control aging of interface counters
dhcp|Enable DHCP server and relay agent
nagle|Enable Nagle's congestion control algorithm
pad|Enable PAD commands
password-encryption|Encrypt system passwords
password-recovery|Disable password recovery
private-config-encryption|Encrypt private config file
sequence-numbers|Stamp logger messages with a sequence number
tcp-keepalives-in|Generate keepalives on idle incoming network connections
tcp-keepalives-out|Generate keepalives on idle outgoing network connections
tcp-small-servers|Enable small TCP servers (e.g., ECHO)
timestamps|Timestamp debug/log messages
udp-small-servers|Enable small UDP servers (e.g., ECHO)
@crypto
ca|Certification authority
dynamic-map|Specify a dynamic crypto map template
engine|Enter a crypto engine configurable menu
ikev2|Configure IKEv2 Options
ipsec|Configure IPSEC policy
isakmp|Configure ISAKMP policy
key|Long term key operations
logging|logging messages
map|Enter a crypto map
pki|Public Key components
@crypto key
decrypt|Decrypt a keypair.
encrypt|Encrypt a keypair.
export|Export keys
generate|Generate new keys
import|Import keys
move|Move keys
pubkey-chain|Enter a public key chain
storage|default storage location for keypairs
zeroize|Remove keys
@crypto key generate
ec|Generate EC keys for ECDSA
rsa|Generate RSA keys
@crypto key generate rsa
encryption|Generate a general purpose RSA key pair for encryption
exportable|Allow the key to be exported
general-keys|Generate a general purpose RSA key pair for signing and encryption
label|Provide a label
modulus|Provide number of modulus bits on the command line
on|create keys on specified device.
redundancy|Allow the key to be synced to high-availability peer
signature|Generate a general purpose RSA key pair for signature
storage|Store key on specified device
usage-keys|Generate separate RSA key pairs for signing and encryption
<cr>|<cr>
@crypto key generate rsa modulus
<512-4096>|size of the key modulus [512-4096]
@crypto key generate rsa general-keys
exportable|Allow the key to be exported
label|Provide a label
modulus|Provide number of modulus bits on the command line
on|create keys on specified device.
redundancy|Allow the key to be synced to high-availability peer
storage|Store key on specified device
<cr>|<cr>
@crypto ikev2
authorization|Ikev2 authorization data
certificate-cache|Cache for storing certs fetched from HTTP URLs
cookie-challenge|Enable cookie-challenge
diagnose|diagnose
dpd|Enable IKE liveness check for peers
fragmentation|IKEv2 fragmentation
http-url|Enable http URL lookup
keyring|Define IKEv2 keyrings
limit|Limit the number of maximum and negotiating sa
name-mangler|Define name mangler
nat|NAT keepalive
policy|Define IKEV2 policies
profile|Define IKEv2 profiles
proposal|Define IKEV2 proposals
redirect|IKEv2 Redirect Mechanism for load-balancing
window|IKEV2 window size
@crypto ipsec
client|Configure a remote access client
df-bit|Handling of encapsulated DF bit.
fragmentation|IPsec fragmentation policy
nat-transparency|IPsec NAT transparency model
optional|Enable optional encryption for IPSec
profile|Configure an ipsec policy profile
security-association|Security association parameters
transform-set|Define transform and settings
@crypto ipsec transform-set
WORD|Transform set tag
@crypto ipsec transform-set WORD
ah-md5-hmac|AH-HMAC-MD5 transform
ah-sha-hmac|AH-HMAC-SHA transform
ah-sha256-hmac|AH-HMAC-SHA256 transform
esp-3des|ESP transform using 3DES(EDE) cipher (168 bits)
esp-aes|ESP transform using AES cipher
esp-des|ESP transform using DES cipher (56 bits)
esp-gcm|ESP transform using GCM cipher
esp-md5-hmac|ESP transform using HMAC-MD5 auth
esp-null|ESP transform w/o cipher
esp-sha-hmac|ESP transform using HMAC-SHA auth
esp-sha256-hmac|ESP transform using HMAC-SHA256 auth
esp-sha384-hmac|ESP transform using HMAC-SHA384 auth
esp-sha512-hmac|ESP transform using HMAC-SHA512 auth
@ntp
access-group|Control NTP access
allow|Allow processing of packets
authenticate|Authenticate time sources
authentication-key|Authentication key for trusted time sources
broadcastdelay|Estimated round-trip delay
clock-period|Length of hardware clock tick
logging|Enable NTP message logging
master|Act as NTP master clock
max-associations|Set maximum number of associations
orphan|Threshold Stratum for orphan mode
passive|NTP passive mode
peer|Configure NTP peer
refclock|NTP Reference Clock
server|Configure NTP server
source|Configure interface for source address
trusted-key|Key numbers for trusted time sources
update-calendar|Periodically update calendar with NTP time
@ntp master
<1-15>|Stratum number
<cr>|<cr>
@ntp server
Hostname or A.B.C.D|IP address of peer
ip|Use IP for DNS resolution
ipv6|Use IPv6 for DNS resolution
vrf|VPN Routing/Forwarding Information
@ntp peer
Hostname or A.B.C.D|IP address of peer
ip|Use IP for DNS resolution
ipv6|Use IPv6 for DNS resolution
vrf|VPN Routing/Forwarding Information
@ntp source
${IF}
@logging
Hostname or A.B.C.D|IP address of the logging host
buffered|Set buffered logging parameters
console|Set console logging parameters
discriminator|Create or modify a message discriminator
event|Global interface events
facility|Facility parameter for syslog messages
host|Set syslog server IP address and parameters
monitor|Set terminal line (monitor) logging parameters
on|Enable logging to all enabled destinations
origin-id|Add origin ID to syslog messages
rate-limit|Set messages per second limit
source-interface|Specify interface for source address in logging transactions
trap|Set syslog server logging level
userinfo|Enable logging of user info on privileged mode enabling
@snmp-server
chassis-id|String to uniquely identify this chassis
community|Enable SNMP; set community string and access privs
contact|Text for mib object sysContact
enable|Enable SNMP Traps or Informs
engineID|Configure a local or remote SNMPv3 engineID
group|Define a User Security Model group
host|Specify hosts to receive SNMP notifications
ifindex|Enable ifindex persistence
location|Text for mib object sysLocation
trap-source|Assign an interface for the source address of all traps
user|Define a user who can access the SNMP engine
view|Define an SNMP MIB view
@banner
LINE|c banner-text c, where 'c' is a delimiting character
exec|Set EXEC process creation banner
incoming|Set incoming terminal line banner
login|Set login banner
motd|Set Message of the Day banner
prompt-timeout|Set Message for login authentication timeout
slip-ppp|Set Message for SLIP/PPP
@clock
calendar-valid|Calendar time is authoritative
summer-time|Configure summer (daylight savings) time
timezone|Configure time zone
@errdisable
detect|Error disable detection
flap-setting|Error disable flap detection setting
recovery|Error disable recovery
@errdisable recovery
cause|Enable error disable recovery for application
interval|Error disable recovery timer value
@errdisable recovery interval
<30-86400>|timer-interval(sec)
@errdisable recovery cause
all|Enable timer to recover from all error causes
arp-inspection|Enable timer to recover from arp inspection error disable state
bpduguard|Enable timer to recover from BPDU Guard error
channel-misconfig|Enable timer to recover from channel misconfig error
dhcp-rate-limit|Enable timer to recover from dhcp-rate-limit error
link-flap|Enable timer to recover from link-flap error
loopback|Enable timer to recover from loopback error
psecure-violation|Enable timer to recover from psecure violation error
storm-control|Enable timer to recover from storm-control error
udld|Enable timer to recover from udld error
@port-channel
auto|Enable Auto-LAG feature
load-balance|EtherChannel Load-Balancing Methods
@port-channel load-balance
dst-ip|Dst IP Addr
dst-mac|Dst Mac Addr
dst-mixed-ip-port|Dst IP Addr and TCP/UDP Port
dst-port|Dst TCP/UDP Port
extended|Extended Load Balance Methods
src-dst-ip|Src XOR Dst IP Addr
src-dst-mac|Src XOR Dst Mac Addr
src-dst-mixed-ip-port|Src XOR Dst IP Addr and TCP/UDP Port
src-dst-port|Src XOR Dst TCP/UDP Port
src-ip|Src IP Addr
src-mac|Src Mac Addr
src-mixed-ip-port|Src IP Addr and TCP/UDP Port
src-port|Src TCP/UDP Port
@key
chain|Key-chain management
config-key|Set a private configuration key
@key chain
WORD|Key-chain name
@aaa
accounting|Accounting configurations parameters.
attribute|AAA attribute definitions
authentication|Authentication configurations parameters.
authorization|Authorization configurations parameters.
common-criteria|AAA Common Criteria
group|AAA group definitions
local|AAA Local method options
new-model|Enable NEW access control commands and functions.(Disables OLD commands.)
server|Local AAA server
session-id|AAA Session ID
@track
<1-1000>|Tracked object
resolution|Tracking resolution parameters
timer|Polling interval timers
@track <1-1000>
interface|Select an interface to track
ip|IP protocol
list|Group objects in a list
@template
WORD|Template name
@access-list
<1-99>|IP standard access list
<100-199>|IP extended access list
<1300-1999>|IP standard access list (expanded range)
<200-299>|Protocol type-code access list
<2000-2699>|IP extended access list (expanded range)
<700-799>|48-bit MAC address access list
dynamic-extended|Extend the dynamic ACL absolute timer
rate-limit|Simple rate-limit specific access list
@access-list <1-99>
deny|Specify packets to reject
permit|Specify packets to forward
remark|Access list entry comment
@access-list <1-99> permit
Hostname or A.B.C.D|Address to match
any|Any source host
host|A single host address
@access-list <1-99> deny
Hostname or A.B.C.D|Address to match
any|Any source host
host|A single host address
@access-list <100-199>
deny|Specify packets to reject
dynamic|Specify a DYNAMIC list of PERMITs or DENYs
permit|Specify packets to forward
remark|Access list entry comment
@access-list <100-199> permit
${PROTO}
@access-list <100-199> deny
${PROTO}
@fhrp
delay|FHRP delay
version|FHRP version
@fhrp version
vrrp|VRRP version
@fhrp version vrrp
v2|VRRP version 2
v3|VRRP version 3
`,
if:`@
arp|ARP interface subcommands
auto|Configure Automation
bandwidth|Set bandwidth informational parameter
bfd|BFD interface configuration commands
carrier-delay|Specify delay for interface transitions
cdp|CDP interface subcommands
channel-group|Etherchannel/port bundling configuration
channel-protocol|Select the channel protocol (LACP, PAgP)
crypto|Encryption/Decryption commands
dampening|Enable event dampening
default|Set a command to its defaults
delay|Specify interface throughput delay
description|Interface specific description
dot1x|Interface Config Commands for IEEE 802.1X
duplex|Configure duplex operation.
encapsulation|Set encapsulation type for an interface
exit|Exit from interface configuration mode
flowcontrol|Configure flow operation.
help|Description of the interactive help system
hold-queue|Set hold queue depth
ip|Interface Internet Protocol config commands
ipv6|IPv6 interface subcommands
keepalive|Enable keepalive
lacp|LACP interface subcommands
lldp|LLDP interface subcommands
load-interval|Specify interval for load calculation for an interface
logging|Configure logging for interface
mac|MAC interface commands
mtu|Set the interface Maximum Transmission Unit (MTU)
negotiation|Select Autonegotiation mode
no|Negate a command or set its defaults
ntp|Configure NTP
pagp|PAgP interface subcommands
power|Power configuration
service-policy|Configure CPL Service Policy
shutdown|Shutdown the selected interface
snmp|Modify SNMP interface parameters
source|Get config from another source
spanning-tree|Spanning Tree Subsystem
speed|Configure speed operation.
standby|HSRP interface configuration commands
storm-control|storm configuration
switchport|Set switching mode characteristics
tunnel|protocol-over-protocol tunneling
udld|Configure UDLD enabled or disabled and ignore global UDLD setting
vrf|VPN Routing/Forwarding parameters on the interface
vrrp|VRRP Interface configuration commands
@description
LINE|Up to 240 characters describing this interface
@bandwidth
<1-100000000>|Bandwidth in kilobits
inherit|Specify that bandwidth is inherited
@duplex
auto|Enable AUTO duplex configuration
full|Force full duplex operation
half|Force half-duplex operation
@speed
10|Force 10 Mbps operation
100|Force 100 Mbps operation
1000|Force 1000 Mbps operation
auto|Enable AUTO speed configuration
nonegotiate|Do not negotiate speed
@ip
access-group|Specify access control for packets
address|Set the IP address of an interface
arp|Configure ARP features
authentication|authentication subcommands
bandwidth-percent|Set EIGRP bandwidth limit
dhcp|Configure DHCP parameters for this interface
directed-broadcast|Enable forwarding of directed broadcasts
eigrp|IP-EIGRP interface commands
flow|NetFlow related commands
hello-interval|Configures EIGRP-IPv4 hello interval
helper-address|Specify a destination address for UDP broadcasts
igmp|IGMP interface commands
local-proxy-arp|Enable local-proxy ARP
mask-reply|Enable sending ICMP Mask Reply messages
mtu|Set IP Maximum Transmission Unit
nat|NAT interface commands
nbar|Network-Based Application Recognition
ospf|OSPF interface commands
pim|PIM interface commands
policy|Enable policy routing
proxy-arp|Enable proxy ARP
redirects|Enable sending ICMP Redirect messages
route-cache|Enable fast-switching cache for outgoing packets
split-horizon|Perform split horizon
summary-address|Perform address summarization
tcp|TCP header compression and other parameters
unnumbered|Enable IP processing without an explicit address
unreachables|Enable sending ICMP Unreachable messages
verify|Enable per packet validation
virtual-reassembly|Virtual Reassembly
vrf|VPN Routing/Forwarding parameters on the interface
@ip address
A.B.C.D|IP address
dhcp|IP Address negotiated via DHCP
pool|IP Address autoconfigured from a local DHCP pool
@ip address A.B.C.D
A.B.C.D|IP subnet mask
@ip address A.B.C.D A.B.C.D
secondary|Make this IP address a secondary address
<cr>|<cr>
@ip helper-address
A.B.C.D|IP destination address
global|Helper-address is global
vrf|VRF name for helper-address (if different from interface VRF)
@ip access-group
<1-199>|IP access list (standard or extended)
<1300-2699>|IP expanded access list (standard or extended)
WORD|Access-list name
@ip access-group <1-199>
in|inbound packets
out|outbound packets
@ip access-group <1300-2699>
in|inbound packets
out|outbound packets
@ip access-group WORD
in|inbound packets
out|outbound packets
@ip nat
enable|Enable Interface for NAT
inside|Inside interface for address translation
outside|Outside interface for address translation
@ip ospf
<1-65535>|Process ID
authentication|Enable authentication
authentication-key|Authentication password (key)
bfd|BFD on this interface
cost|Interface cost
database-filter|Filter OSPF LSA during synchronization and flooding
dead-interval|Interval after which a neighbor is declared dead
demand-circuit|OSPF demand circuit
flood-reduction|OSPF Flood Reduction
hello-interval|Time between HELLO packets
lls|Link-local Signaling (LLS) support
message-digest-key|Message digest authentication password (key)
mtu-ignore|Ignores the MTU in DBD packets
network|Network type
prefix-suppression|OSPF prefix suppression
priority|Router priority
resync-timeout|Interval after which adjacency is reset if oob-resync is not started
retransmit-interval|Time between retransmitting lost link state advertisements
shutdown|Set OSPF protocol's state to disable under current interface
transmit-delay|Link state transmit delay
ttl-security|TTL security check
@ip ospf <1-65535>
area|Set the OSPF area ID
@ip ospf <1-65535> area
<0-4294967295>|OSPF area ID as a decimal value
A.B.C.D|OSPF area ID in IP address format
@ip ospf network
broadcast|Specify OSPF broadcast multi-access network
non-broadcast|Specify OSPF NBMA network
point-to-multipoint|Specify OSPF point-to-multipoint network
point-to-point|Specify OSPF point-to-point network
@ip ospf authentication
key-chain|Use a key-chain for cryptographic authentication keys
message-digest|Use message-digest authentication
null|Use no authentication
<cr>|<cr>
@ip ospf cost
<1-65535>|Cost
@ip ospf priority
<0-255>|Priority
@ip ospf hello-interval
<1-65535>|Seconds
@ip ospf dead-interval
<1-65535>|Seconds
minimal|Set to 1 second
@ipv6
address|Configure IPv6 address on interface
cef|Cisco Express Forwarding for IPv6
dhcp|IPv6 DHCP interface subcommands
eigrp|Configure EIGRP IPv6 on interface
enable|Enable IPv6 on interface
mtu|Set IPv6 Maximum Transmission Unit
nd|IPv6 interface Neighbor Discovery subcommands
ospf|OSPF interface commands
redirects|Enable sending of ICMP Redirect messages
router|IPv6 Router interface commands
traffic-filter|Access control list for packets
unnumbered|Preferred interface for source address selection
unreachables|Enable sending of ICMP Unreachable messages
verify|Enable per packet validation
@ipv6 address
WORD|General prefix name
X:X:X:X::X|IPv6 link-local address
X:X:X:X::X/<0-128>|IPv6 prefix
autoconfig|Obtain address using autoconfiguration
dhcp|Obtain IPv6 address from DHCP server
@ipv6 nd
cache|Cache entry
dad|Duplicate Address Detection
managed-config-flag|Hosts should use DHCP for address config
ns-interval|Set advertised NS retransmission interval
nud|Neighbor Unreachability Detection
other-config-flag|Hosts should use DHCP for non-address config
prefix|Configure IPv6 Routing Prefix Advertisement
ra|Router Advertisement control
reachable-time|Set advertised reachability time
router-preference|Set default router preference value
@ipv6 nd ra
dns|Configure DNS Server Advertisement
hop-limit|Set hop-limit value in RA
interval|Set IPv6 Router Advertisement Interval
lifetime|Set IPv6 Router Advertisement Lifetime
mtu|RA MTU Option
solicited|RA solicited messages
suppress|Suppress IPv6 Router Advertisements
@ipv6 nd ra suppress
all|Suppress all IPv6 RA
<cr>|<cr>
@ipv6 ospf
<1-65535>|Process ID
authentication|Enable authentication
bfd|BFD on this interface
cost|Interface cost
database-filter|Filter OSPF LSA during synchronization and flooding
dead-interval|Interval after which a neighbor is declared dead
demand-circuit|OSPF demand circuit
encryption|Enable encryption
flood-reduction|OSPF Flood Reduction
hello-interval|Time between HELLO packets
mtu-ignore|Ignores the MTU in DBD packets
network|Network type
priority|Router priority
retransmit-interval|Time between retransmitting lost link state advertisements
transmit-delay|Link state transmit delay
@ipv6 ospf <1-65535>
area|Set the OSPF area ID
@ipv6 ospf <1-65535> area
<0-4294967295>|OSPF area ID as a decimal value
A.B.C.D|OSPF area ID in IP address format
@switchport
access|Set access mode characteristics of the interface
autostate|Include or exclude this port from vlan link up calculation
block|Disable forwarding of unknown uni/multi cast addresses
host|Set port host
mode|Set trunking mode of the interface
nonegotiate|Device will not engage in negotiation protocol on this interface
port-security|Security related command
priority|Set appliance 802.1p priority
protected|Configure an interface to be a protected port
trunk|Set trunking characteristics of the interface
voice|Voice appliance attributes
<cr>|<cr>
@switchport mode
access|Set trunking mode to ACCESS unconditionally
dot1q-tunnel|set trunking mode to TUNNEL unconditionally
dynamic|Set trunking mode to dynamically negotiate access or trunk mode
private-vlan|Set private-vlan mode
trunk|Set trunking mode to TRUNK unconditionally
@switchport mode dynamic
auto|Set trunking mode dynamic negotiation parameter to AUTO
desirable|Set trunking mode dynamic negotiation parameter to DESIRABLE
@switchport access
vlan|Set VLAN when interface is in access mode
@switchport access vlan
<1-4094>|VLAN ID of the VLAN when this port is in access mode
dynamic|When in access mode, this interfaces VLAN is controlled by VMPS
name|Name of the VLAN when this port is in access mode
@switchport trunk
allowed|Set allowed VLAN characteristics when interface is in trunking mode
encapsulation|Set trunking encapsulation when interface is in trunking mode
native|Set trunking native characteristics when interface is in trunking mode
pruning|Set pruning VLAN characteristics when interface is in trunking mode
@switchport trunk allowed
vlan|Set allowed VLANs when interface is in trunking mode
@switchport trunk allowed vlan
WORD|VLAN IDs of the allowed VLANs when this port is in trunking mode
add|add VLANs to the current list
all|all VLANs
except|all VLANs except the following
none|no VLANs
remove|remove VLANs from the current list
@switchport trunk native
vlan|Set native VLAN when interface is in trunking mode
@switchport trunk native vlan
<1-4094>|VLAN ID of the native VLAN when this port is in trunking mode
tag|Set native VLAN tagging state
@switchport trunk encapsulation
dot1q|Interface uses only 802.1q trunking encapsulation when trunking
isl|Interface uses only ISL trunking encapsulation when trunking
negotiate|Device will negotiate trunking encapsulation with peer on interface
@switchport port-security
aging|Port-security aging commands
mac-address|Secure mac address
maximum|Max secure addresses
violation|Security violation mode
<cr>|<cr>
@switchport port-security violation
protect|Security violation protect mode
restrict|Security violation restrict mode
shutdown|Security violation shutdown mode
@switchport port-security mac-address
H.H.H|48 bit mac address
forwarding-table|Add secure addresses from forwarding table
sticky|Configure dynamic secure addresses as sticky
@switchport port-security maximum
<1-4097>|Maximum addresses
@spanning-tree
bpdufilter|Don't send or receive BPDUs on this interface
bpduguard|Don't accept BPDUs on this interface
cost|Change an interface's spanning tree port path cost
guard|Change an interface's spanning tree guard mode
link-type|Specify a link type for spanning tree protocol use
mst|Multiple spanning tree
port-priority|Change an interface's spanning tree port priority
portfast|Spanning tree portfast options
vlan|VLAN Switch Spanning Tree
@spanning-tree portfast
disable|Disable portfast for this interface
edge|Enable portfast edge on the interface
network|Enable portfast network on the interface
trunk|Enable portfast on the interface even in trunk mode
<cr>|<cr>
@spanning-tree bpduguard
disable|Disable BPDU guard for this interface
enable|Enable BPDU guard for this interface
@spanning-tree guard
loop|Set guard mode to loop guard on interface
none|Set guard mode to none
root|Set guard mode to root guard on interface
@spanning-tree link-type
point-to-point|Consider the interface as point-to-point
shared|Consider the interface as shared
@channel-group
<1-128>|Channel group number
auto|Enable Auto-LAG
@channel-group <1-128>
mode|Etherchannel Mode of the interface
@channel-group <1-128> mode
active|Enable LACP unconditionally
auto|Enable PAgP only if a PAgP device is detected
desirable|Enable PAgP unconditionally
on|Enable Etherchannel only
passive|Enable LACP only if a LACP device is detected
@channel-protocol
lacp|Prepare interface for LACP protocol
pagp|Prepare interface for PAgP protocol
@lacp
max-bundle|LACP maximum number of ports to bundle in this port channel
min-bundle|Minimum number of ports to bundle in this port channel
port-priority|LACP priority on this interface
rate|Rate at which LACP packets are sent
@standby
<0-255>|group number
authentication|Authentication
bfd|Enable HSRP BFD
delay|HSRP initialisation delay
follow|Name of HSRP group to follow
ip|Enable HSRP IPv4 and set the virtual IP address
ipv6|Enable HSRP IPv6
mac-address|Virtual MAC address
mac-refresh|Refresh MAC cache on switch by periodically sending packet from virtual mac address
name|Redundancy name string
preempt|Overthrow lower priority Active routers
priority|Priority level
redirect|Configure sending of ICMP Redirect messages with an HSRP virtual IP address as the gateway IP address
timers|Hello and hold timers
track|Priority tracking
use-bia|HSRP uses interface's burned in address
version|HSRP version
@standby <0-255>
authentication|Authentication
follow|Name of HSRP group to follow
ip|Enable HSRP IPv4 and set the virtual IP address
ipv6|Enable HSRP IPv6
mac-address|Virtual MAC address
name|Redundancy name string
preempt|Overthrow lower priority Active routers
priority|Priority level
timers|Hello and hold timers
track|Priority tracking
@standby version
<1-2>|Version
@standby <0-255> authentication
WORD|Plain text authentication string (8 chars max)
md5|Use MD5 authentication
text|Plain text authentication
@standby <0-255> authentication md5
key-chain|Set key chain
key-string|Set key string
@standby <0-255> priority
<0-255>|Priority value
@standby <0-255> ip
A.B.C.D|Virtual IP address
<cr>|<cr>
@standby <0-255> preempt
delay|Wait before preempting
<cr>|<cr>
@standby <0-255> track
<1-1000>|Tracked object number
@vrrp
<1-255>|Group number
@vrrp <1-255>
address-family|Select the address family
authentication|Authentication
description|Group specific description
ip|Enable Virtual Router Redundancy Protocol (VRRP) for IP
preempt|Enable preemption of lower priority Master
priority|Priority of this VRRP group
shutdown|Disable VRRP Configuration
timers|Set the VRRP timers
track|Event Tracking
@vrrp <1-255> address-family
ipv4|IPv4 Address Family
ipv6|IPv6 Address Family
@vrrp <1-255> ip
A.B.C.D|VRRP group IP address
@vrrp <1-255> priority
<1-254>|Priority level
@vrrp <1-255> authentication
WORD|authentication string
md5|Use MD5 authentication
text|Plain text authentication
@encapsulation
dot1Q|IEEE 802.1Q Virtual LAN
@encapsulation dot1Q
<1-4094>|IEEE 802.1Q VLAN ID
@storm-control
action|Action to take for storm-control
broadcast|Broadcast address storm control
multicast|Multicast address storm control
unicast|Unicast address storm control
@storm-control action
shutdown|Shutdown this interface if a storm occurs
trap|Send SNMP trap if a storm occurs
@storm-control broadcast
level|Set storm suppression level on this interface
@storm-control broadcast level
<0.00 - 100.00>|Enter rising threshold
bps|Enter suppression level in bits per second
pps|Enter suppression level in packets per second
@tunnel
bandwidth|Set tunnel bandwidth informational parameter
checksum|enable end to end checksumming of packets
destination|destination of tunnel
key|security or selector key
mode|tunnel encapsulation method
path-mtu-discovery|Enable Path MTU Discovery on tunnel
protection|Enable tunnel protection
source|source of tunnel packets
tos|set type of service byte
ttl|set time to live
vrf|set tunnel vrf membership
@tunnel source
A.B.C.D|ip address
X:X:X:X::X|IPv6 address
${IF}
dynamic|Dynamic Source
@tunnel destination
Hostname or A.B.C.D|ip address or host name
X:X:X:X::X|IPv6 address
dynamic|Dynamic destination
@tunnel mode
aurp|AURP TunnelTalk AppleTalk encapsulation
gre|generic route encapsulation protocol
ipip|IP over IP encapsulation
ipsec|IPSec tunnel encapsulation
ipv6|Generic packet tunneling in IPv6
ipv6ip|IPv6 over IP encapsulation
mpls|MPLS encapsulations
@tunnel protection
ipsec|IPSec
@tunnel protection ipsec
profile|Determine the ipsec policy profile to use.
@bfd
echo|Use echo adjunct as bfd detection mechanism
interval|Transmit interval between BFD packets
template|BFD template
@bfd interval
<50-9999>|Milliseconds
@bfd interval <50-9999>
min_rx|Minimum receive interval capability
@bfd interval <50-9999> min_rx
<50-9999>|Milliseconds
@bfd interval <50-9999> min_rx <50-9999>
multiplier|Multiplier value used to compute holddown
@bfd interval <50-9999> min_rx <50-9999> multiplier
<3-50>|value used to multiply the interval
@load-interval
<30-600>|Load interval delay in seconds
`,
line:`@
absolute-timeout|Set absolute timeout for line disconnection
access-class|Filter connections based on an IP access list
activation-character|Define the activation character
autocommand|Automatically execute an EXEC command
default|Set a command to its defaults
escape-character|Change the current line's escape character
exec|Start an EXEC process
exec-timeout|Set the EXEC timeout
exit|Exit from line configuration mode
help|Description of the interactive help system
history|Enable and control the command history function
length|Set number of lines on a screen
location|Enter terminal location description
logging|Modify message logging facilities
login|Enable password checking
logout-warning|Set Warning countdown for absolute timeout of line
motd-banner|Enable the display of the MOTD banner
no|Negate a command or set its defaults
password|Set a password
privilege|Change privilege level for line
session-timeout|Set interval for closing connection when there is no input traffic
stopbits|Set async line stop bits
terminal-type|Set the terminal type
transport|Define transport protocols for line
width|Set width of the display terminal
@login
authentication|Authentication parameters.
local|Local password checking
<cr>|<cr>
@transport
input|Define which protocols to use when connecting to the terminal server
output|Define which protocols to use for outgoing connections
preferred|Specify the preferred protocol to use
@transport input
all|All protocols
none|No protocols
ssh|TCP/IP SSH protocol
telnet|TCP/IP Telnet protocol
@exec-timeout
<0-35791>|Timeout in minutes
@logging
synchronous|Synchronized message output
@access-class
<1-199>|IP access list
<1300-2699>|IP expanded access list
WORD|Access-list name
@access-class <1-199>
in|Filter incoming connections
out|Filter outgoing connections
@access-class <1300-2699>
in|Filter incoming connections
out|Filter outgoing connections
@access-class WORD
in|Filter incoming connections
out|Filter outgoing connections
@password
0|Specifies an UNENCRYPTED password will follow
7|Specifies a HIDDEN password will follow
LINE|The UNENCRYPTED (cleartext) line password
@privilege
level|Assign default privilege level for line
`,
vlan:`@
are|Maximum number of All Route Explorer hops for this VLAN (or zero if none specified)
backupcrf|Backup CRF mode of the VLAN
exit|Apply changes, bump revision number, and exit mode
media|Media type of the VLAN
mtu|VLAN Maximum Transmission Unit
name|Ascii name of the VLAN
no|Negate a command or set its defaults
parent|ID number of the Parent VLAN of FDDI or Token Ring type VLANs
private-vlan|Configure a private VLAN
remote-span|Configure as Remote SPAN VLAN
ring|Ring number of FDDI or Token Ring type VLANs
said|IEEE 802.10 SAID
shutdown|Shutdown VLAN switching
state|Operation state of the VLAN
ste|Maximum number of Spanning Tree Explorer hops for this VLAN (or zero if none specified)
stp|Spanning tree characteristics of the VLAN
tb-vlan1|ID number of the first translational VLAN for this VLAN (or zero if none)
tb-vlan2|ID number of the second translational VLAN for this VLAN (or zero if none)
@name
WORD|The ascii name for the VLAN
`,
mst:`@
abort|Exit region configuration mode, aborting changes
exit|Exit region configuration mode, applying changes
instance|Map vlans to an MST instance
name|Set configuration name
no|Negate a command or set its defaults
private-vlan|Set private-vlan synchronization
revision|Set configuration revision number
show|Display region configurations
@instance
<0-4094>|MST instance id
@instance <0-4094>
vlan|Range of vlans to add to the instance mapping
@instance <0-4094> vlan
LINE|vlan range ex: 1-65, 72, 300 -200
@name
WORD|Configuration name
@revision
<0-65535>|Configuration revision number
`,
'router:ospf':`@
address-family|Enter Address Family command mode
area|OSPF area parameters
auto-cost|Calculate OSPF interface cost according to bandwidth
bfd|BFD configuration commands
capability|Enable specific OSPF feature
compatible|OSPF compatibility list
default|Set a command to its defaults
default-information|Control distribution of default information
default-metric|Set metric of redistributed routes
discard-route|Enable or disable discard-route installation
distance|Define an administrative distance
distribute-list|Filter networks in routing updates
domain-id|OSPF domain-id
domain-tag|OSPF domain-tag
exit|Exit from routing protocol configuration mode
help|Description of the interactive help system
ignore|Do not complain about specific event
interface-id|Source of the interface ID
ispf|Enable incremental SPF computation
limit|Limit a specific OSPF feature
local-rib-criteria|Enable or disable usage of local RIB as route criteria
log-adjacency-changes|Log changes in adjacency state
max-lsa|maximum number of non self-generated LSAs to accept
max-metric|Set maximum metric
maximum-paths|Forward packets over multiple paths
mpls|Configure MPLS routing protocol parameters
neighbor|Specify a neighbor router
network|Enable routing on an IP network
no|Negate a command or set its defaults
nsf|Non-stop forwarding
passive-interface|Suppress routing updates on an interface
prefix-suppression|Enable prefix suppression
priority|OSPF topology priority
queue-depth|Hello/Router process queue depth
redistribute|Redistribute information from another routing protocol
router-id|router-id for this OSPF process
shutdown|Shutdown the OSPF protocol under the current instance
summary-address|Configure IP address summaries
timers|Adjust routing timers
traffic-share|How to compute traffic share over alternate paths
ttl-security|TTL security check
@network
A.B.C.D|Network number
@network A.B.C.D
A.B.C.D|OSPF wild card bits
@network A.B.C.D A.B.C.D
area|Set the OSPF area ID
@network A.B.C.D A.B.C.D area
<0-4294967295>|OSPF area ID as a decimal value
A.B.C.D|OSPF area ID in IP address format
@router-id
A.B.C.D|OSPF router-id in IP address format
@passive-interface
${IF}
default|Suppress routing updates on all interfaces
@default-information
originate|Distribute a default route
@default-information originate
always|Always advertise default route
metric|OSPF default metric
metric-type|OSPF metric type for default routes
route-map|Route-map reference
<cr>|<cr>
@redistribute
bgp|Border Gateway Protocol (BGP)
connected|Connected
eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
isis|ISO IS-IS
iso-igrp|IGRP for OSI networks
lisp|Locator ID Separation Protocol (LISP)
mobile|Mobile routes
odr|On Demand stub Routes
ospf|Open Shortest Path First (OSPF)
ospfv3|OSPFv3
rip|Routing Information Protocol (RIP)
static|Static routes
@redistribute eigrp
<1-65535>|Autonomous system number
@redistribute eigrp <1-65535>
metric|Metric for redistributed routes
metric-type|OSPF/IS-IS exterior metric type for redistributed routes
nssa-only|Limit redistributed routes to NSSA areas
route-map|Route map reference
subnets|Consider subnets for redistribution into OSPF
tag|Set tag for routes redistributed into OSPF
<cr>|<cr>
@bfd
all-interfaces|Enable BFD on all interfaces
@area
<0-4294967295>|OSPF area ID as a decimal value
A.B.C.D|OSPF area ID in IP address format
@area <0-4294967295>
authentication|Enable authentication
capability|Enable area specific capability
default-cost|Set the summary default-cost of a NSSA/stub area
filter-list|Filter networks between OSPF areas
nssa|Specify a NSSA area
range|Summarize routes matching address/mask (border routers only)
sham-link|Define a sham link and its parameters
stub|Specify a stub area
virtual-link|Define a virtual link and its parameters
@auto-cost
reference-bandwidth|Use reference bandwidth method to assign OSPF cost
`,
'router:eigrp':`@
address-family|Enter Address Family command mode
auto-summary|Enable automatic network number summarization
bfd|BFD configuration commands
default|Set a command to its defaults
default-information|Control distribution of default information
default-metric|Set metric of redistributed routes
distance|Define an administrative distance
distribute-list|Filter entries in eigrp updates
eigrp|EIGRP specific commands
exit|Exit from routing protocol configuration mode
help|Description of the interactive help system
maximum-paths|Forward packets over multiple paths
metric|Modify metrics and parameters for advertisement
neighbor|Specify a neighbor router
network|Enable routing on an IP network
no|Negate a command or set its defaults
offset-list|Add or subtract offset from EIGRP metrics
passive-interface|Suppress routing updates on an interface
redistribute|Redistribute IPv4 routes from another routing protocol
shutdown|Shutdown address family
summary-metric|Summary metric
timers|Adjust routing timers
traffic-share|How to compute traffic share over alternate paths
variance|Control load balancing variance
@eigrp
default-route-tag|Tag for default route
event-log-size|Set EIGRP event log size
event-logging|Log IP-EIGRP routing events
log-neighbor-changes|Enable/Disable IP-EIGRP neighbor logging
log-neighbor-warnings|Enable/Disable IP-EIGRP neighbor warnings
router-id|router-id for this EIGRP process
stub|Set IP-EIGRP as stubbed router
@eigrp router-id
A.B.C.D|EIGRP Router-ID in IP address format
@network
A.B.C.D|Network number
@network A.B.C.D
A.B.C.D|EIGRP wild card bits
<cr>|<cr>
@passive-interface
${IF}
default|Suppress routing updates on all interfaces
@redistribute
bgp|Border Gateway Protocol (BGP)
connected|Connected
eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
isis|ISO IS-IS
lisp|Locator ID Separation Protocol (LISP)
mobile|Mobile routes
odr|On Demand stub Routes
ospf|Open Shortest Path First (OSPF)
rip|Routing Information Protocol (RIP)
static|Static routes
@redistribute ospf
<1-65535>|Process ID
@redistribute ospf <1-65535>
match|Redistribution of OSPF routes
metric|Metric for redistributed routes
route-map|Route map reference
<cr>|<cr>
@default-metric
<1-4294967295>|Bandwidth in Kbits per second
`,
'router:eigrpn':`@
address-family|Enter Address Family command mode
default|Set a command to its defaults
exit|Exit from routing protocol configuration mode
help|Description of the interactive help system
no|Negate a command or set its defaults
service-family|Enter Service Family command mode
shutdown|Shutdown this instance of EIGRP
@address-family
ipv4|Address Family
ipv6|Address Family
@address-family ipv4
autonomous-system|Specify Address-Family Autonomous System Number
multicast|Address Family modifier
unicast|Address Family modifier
vrf|Specify a specific virtual routing/forwarding instance
@address-family ipv4 unicast
autonomous-system|Specify Address-Family Autonomous System Number
vrf|Specify a specific virtual routing/forwarding instance
@address-family ipv4 unicast autonomous-system
<1-65535>|Autonomous System
@address-family ipv4 autonomous-system
<1-65535>|Autonomous System
`,
'router-af:eigrpn':`@
af-interface|Enter Address Family interface configuration
bfd|BFD configuration commands
default|Set a command to its defaults
eigrp|EIGRP Address Family specific commands
exit-address-family|Exit Address Family configuration mode
help|Description of the interactive help system
maximum-prefix|Maximum number of prefixes acceptable in aggregate
metric|Modify metrics and parameters for address advertisement
neighbor|Specify an IPv4 neighbor router
network|Enable routing on an IP network
no|Negate a command or set its defaults
remote-neighbors|Specify IPv4 Remote neighbors
shutdown|Shutdown address family
summary-metric|Summary metric
timers|Adjust peering based timers
topology|Topology configuration mode
@af-interface
${IF}
default|default interface configuration
@eigrp
default-route-tag|Tag for default route
log-neighbor-changes|Enable/Disable IP-EIGRP neighbor logging
log-neighbor-warnings|Enable/Disable IP-EIGRP neighbor warnings
router-id|router-id for this EIGRP process
stub|Set address-family in stubbed mode
@eigrp router-id
A.B.C.D|EIGRP Router-ID in IP address format
@network
A.B.C.D|Network number
@network A.B.C.D
A.B.C.D|EIGRP wild card bits
<cr>|<cr>
@topology
base|Base topology
WORD|Topology instance name
`,
'router-af-interface':`@
add-paths|Advertise add paths
authentication|authentication subcommands
bandwidth-percent|Set percentage of bandwidth percentage limit
bfd|Enable Bidirectional Forwarding Detection
dampening-change|Percent interface metric must change to cause update
dampening-interval|Time in seconds to check interface metrics
default|Set a command to its defaults
exit-af-interface|Exit from Address Family Interface configuration mode
hello-interval|Configures hello interval
hold-time|Configures hold time
next-hop-self|Configures EIGRP next-hop-self
no|Negate a command or set its defaults
passive-interface|Suppress address updates on an interface
shutdown|Disable Address-Family on interface
split-horizon|Perform split horizon
summary-address|Perform address summarization
<cr>|<cr>
@authentication
key-chain|key-chain
mode|mode
@summary-address
A.B.C.D|IP address
A.B.C.D/nn|IP prefix <network>/<length>, e.g., 35.0.0.0/8
`,
'router-af-topology':`@
auto-summary|Enable automatic network number summarization
default|Set a command to its defaults
default-information|Control distribution of default information
default-metric|Set metric of redistributed routes
distance|Define an administrative distance
distribute-list|Filter entries in eigrp updates
eigrp|EIGRP specific commands
exit-af-topology|Exit from Address Family Topology configuration mode
maximum-paths|Forward packets over multiple paths
metric|Modify metrics and parameters for advertisement
no|Negate a command or set its defaults
offset-list|Add or subtract offset from EIGRP metrics
redistribute|Redistribute IPv4 routes from another routing protocol
snmp|Modify snmp parameters
summary-metric|Summary metric
timers|Adjust topology specific timers
traffic-share|How to compute traffic share over alternate paths
variance|Control load balancing variance
@redistribute
bgp|Border Gateway Protocol (BGP)
connected|Connected
eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
isis|ISO IS-IS
lisp|Locator ID Separation Protocol (LISP)
mobile|Mobile routes
odr|On Demand stub Routes
ospf|Open Shortest Path First (OSPF)
rip|Routing Information Protocol (RIP)
static|Static routes
@redistribute ospf
<1-65535>|Process ID
@redistribute ospf <1-65535>
match|Redistribution of OSPF routes
metric|Metric for redistributed routes
route-map|Route map reference
<cr>|<cr>
@redistribute ospf <1-65535> metric
<1-4294967295>|Bandwidth metric in Kbits per second
`,
'router:bgp':`@
address-family|Enter Address Family command mode
aggregate-address|Configure BGP aggregate entries
auto-summary|Enable automatic network number summarization
bfd|Define bfd template
bgp|BGP specific commands
default|Set a command to its defaults
default-information|Control distribution of default information
default-metric|Set metric of redistributed routes
distance|Define an administrative distance
distribute-list|Filter networks in routing updates
exit|Exit from routing protocol configuration mode
help|Description of the interactive help system
maximum-paths|Forward packets over multiple paths
maximum-secondary-paths|Maximum secondary paths
neighbor|Specify a neighbor router
network|Specify a network to announce via BGP
no|Negate a command or set its defaults
redistribute|Redistribute information from another routing protocol
scope|Enter scope command mode
synchronization|Perform IGP synchronization
table-map|Map external entry attributes into routing table
template|Enter template command mode
timers|Adjust routing timers
@bgp
always-compare-med|Allow comparing MED from different neighbors
bestpath|Change the default bestpath selection
cluster-id|Configure Route-Reflector Cluster-id
confederation|AS confederation parameters
dampening|Enable route-flap dampening
default|Configure BGP defaults
deterministic-med|Pick the best-MED path among paths advertised from the neighboring AS
graceful-restart|Graceful restart capability parameters
listen|Neighbor subnet range listening
log-neighbor-changes|Log neighbor up/down and reset reason
router-id|Override configured router identifier (peers will reset)
@bgp router-id
A.B.C.D|Manually configured router identifier
interface|Use IPv4 address on interface
vrf|vrf-specific router id configuration
@neighbor
A.B.C.D|Neighbor address
WORD|Neighbor tag
X:X:X:X::X|Neighbor IPv6 address
@neighbor A.B.C.D
activate|Enable the Address Family for this Neighbor
advertisement-interval|Minimum interval between sending BGP routing updates
allowas-in|Accept as-path with my AS present in it
description|Neighbor specific description
disable-connected-check|one-hop away EBGP peer using loopback address
ebgp-multihop|Allow EBGP neighbors not on directly connected networks
fall-over|session fall on peer route lost
local-as|Specify a local-as number
next-hop-self|Disable the next hop calculation for this neighbor
password|Set a password
peer-group|Member of the peer-group
prefix-list|Filter updates to/from this neighbor
remote-as|Specify a BGP neighbor
route-map|Apply route map to neighbor
send-community|Send Community attribute to this neighbor
shutdown|Administratively shut down this neighbor
soft-reconfiguration|Per neighbor soft reconfiguration
timers|BGP per neighbor timers
update-source|Source of routing updates
version|Set the BGP version to match a neighbor
weight|Set default weight for routes from this neighbor
@neighbor A.B.C.D remote-as
<1-4294967295>|AS of remote neighbor
<1.0-XX.YY>|AS of remote neighbor
@neighbor A.B.C.D description
LINE|Up to 80 characters describing this neighbor
@network
A.B.C.D|Network number
@network A.B.C.D
backdoor|Specify a BGP backdoor route
mask|Network mask
route-map|Route-map to modify the attributes
<cr>|<cr>
@network A.B.C.D mask
A.B.C.D|Network mask
`,
'router-af:bgp':`@
aggregate-address|Configure BGP aggregate entries
auto-summary|Enable automatic network number summarization
bgp|BGP specific commands
default|Set a command to its defaults
default-information|Control distribution of default information
default-metric|Set metric of redistributed routes
distance|Define an administrative distance
distribute-list|Filter networks in routing updates
exit-address-family|Exit from Address Family configuration mode
help|Description of the interactive help system
maximum-paths|Forward packets over multiple paths
neighbor|Specify a neighbor router
network|Specify a network to announce via BGP
no|Negate a command or set its defaults
redistribute|Redistribute information from another routing protocol
snmp|Modify snmp parameters
synchronization|Perform IGP synchronization
table-map|Map external entry attributes into routing table
@neighbor
A.B.C.D|Neighbor address
WORD|Neighbor tag
X:X:X:X::X|Neighbor IPv6 address
@neighbor A.B.C.D
activate|Enable the Address Family for this Neighbor
allowas-in|Accept as-path with my AS present in it
next-hop-self|Disable the next hop calculation for this neighbor
prefix-list|Filter updates to/from this neighbor
route-map|Apply route map to neighbor
send-community|Send Community attribute to this neighbor
soft-reconfiguration|Per neighbor soft reconfiguration
weight|Set default weight for routes from this neighbor
@network
A.B.C.D|Network number
@network A.B.C.D
backdoor|Specify a BGP backdoor route
mask|Network mask
route-map|Route-map to modify the attributes
<cr>|<cr>
`,
rtr:`@
area|OSPF area parameters
auto-cost|Calculate OSPF interface cost according to bandwidth
bfd|BFD configuration commands
default|Set a command to its defaults
default-information|Distribution of default information
default-metric|Set metric of redistributed routes
distance|Define an administrative distance
distribute-list|Filter networks in routing updates
exit|Exit from IPv6 routing protocol configuration mode
help|Description of the interactive help system
log-adjacency-changes|Log changes in adjacency state
maximum-paths|Forward packets over multiple paths
no|Negate a command or set its defaults
passive-interface|Suppress routing updates on an interface
redistribute|Redistribute IPv6 prefixes from another routing protocol
router-id|router-id for this OSPF process
shutdown|Shutdown the router process
summary-prefix|Configure IPv6 summary prefix
timers|Adjust routing timers
@router-id
A.B.C.D|OSPF router-id in IP address format
`,
'std-nacl':`@
<1-2147483647>|Sequence Number
default|Set a command to its defaults
deny|Specify packets to reject
exit|Exit from access-list configuration mode
no|Negate a command or set its defaults
permit|Specify packets to forward
remark|Access list entry comment
@permit
Hostname or A.B.C.D|Address to match
any|Any source host
host|A single host address
@deny
Hostname or A.B.C.D|Address to match
any|Any source host
host|A single host address
@remark
LINE|Comment up to 100 characters
`,
'ext-nacl':`@
<1-2147483647>|Sequence Number
default|Set a command to its defaults
deny|Specify packets to reject
dynamic|Specify a DYNAMIC list of PERMITs or DENYs
evaluate|Evaluate an access list
exit|Exit from access-list configuration mode
no|Negate a command or set its defaults
permit|Specify packets to forward
remark|Access list entry comment
@permit
${PROTO}
@deny
${PROTO}
@permit tcp
${SRC}
@deny tcp
${SRC}
@permit udp
${SRC}
@deny udp
${SRC}
@permit ip
${SRC}
@deny ip
${SRC}
@permit icmp
${SRC}
@deny icmp
${SRC}
@remark
LINE|Comment up to 100 characters
`,
'dhcp-config':`@
accounting|Send Accounting Start/Stop messages
address|Configure a reserved address
bootfile|Boot file name
class|Specify a DHCP class
client-identifier|Client identifier
client-name|Client name
default-router|Default routers
dns-server|DNS servers
domain-name|Domain name
exit|Exit from DHCP pool configuration mode
hardware-address|Client hardware address
host|Client IP address and mask
import|Programatically importing DHCP option parameters
lease|Address lease time
netbios-name-server|NetBIOS (WINS) name servers
netbios-node-type|NetBIOS node type
network|Network number and mask
next-server|Next server in boot process
no|Negate a command or set its defaults
option|Raw DHCP options
relay|Function as a DHCP relay
remember|Remember released bindings
server|Configure Server Identifier Override sub-option
update|Dynamic updates
utilization|Configure various utilization parameters
vrf|Associate this pool with a VRF
@default-router
Hostname or A.B.C.D|Router's name or IP address
@dns-server
Hostname or A.B.C.D|Server's name or IP address
@domain-name
WORD|Domain name
@network
A.B.C.D|Network number in dotted-decimal notation
@network A.B.C.D
/nn or A.B.C.D|Network mask or prefix length
<cr>|<cr>
@lease
<0-365>|Days
infinite|Infinite lease
`,
keychain:`@
default|Set a command to its defaults
exit|Exit from key-chain configuration mode
key|Configure a key
no|Negate a command or set its defaults
@key
<0-2147483647>|Key identifier
`,
'keychain-key':`@
accept-lifetime|Set accept lifetime of key
cryptographic-algorithm|Set cryptographic authentication algorithm
default|Set a command to its defaults
exit|Exit from key configuration mode
key-string|Set key string
no|Negate a command or set its defaults
send-lifetime|Set send lifetime of key
@cryptographic-algorithm
hmac-sha-1|HMAC-SHA-1 authentication algorithm
hmac-sha-256|HMAC-SHA-256 authentication algorithm
hmac-sha-384|HMAC-SHA-384 authentication algorithm
hmac-sha-512|HMAC-SHA-512 authentication algorithm
md5|MD5 authentication algorithm
@key-string
0|Specifies an UNENCRYPTED password will follow
7|Specifies a HIDDEN password will follow
LINE|The UNENCRYPTED (cleartext) user password
`,
'ikev2-proposal':`@
default|Set a command to its defaults
encryption|Set encryption algorithm(s) for proposal
exit|Exit from crypto ikev2 proposal sub mode
group|Set the Diffie-Hellman group(s)
integrity|Set integrity hash algorithm(s) for proposal
no|Negate a command or set its defaults
prf|Set prf hash algorithm(s) for proposal
@encryption
3des|Triple DES
aes-cbc-128|AES-CBC-128
aes-cbc-192|AES-CBC-192
aes-cbc-256|AES-CBC-256
aes-gcm-128|Combined-mode,128 bit key,16 byte ICV(Authentication Tag)
aes-gcm-256|Combined-mode,256 bit key,16 byte ICV(Authentication Tag)
des|DES
@integrity
md5|Message Digest 5
sha1|Secure Hash Standard
sha256|Secure Hash Standard 2 (256 bit)
sha384|Secure Hash Standard 2 (384 bit)
sha512|Secure Hash Standard 2 (512 bit)
@group
1|DH 768 MODP
14|DH 2048 MODP
15|DH 3072 MODP
16|DH 4096 MODP
19|DH 256 ECP
2|DH 1024 MODP
20|DH 384 ECP
21|DH 521 ECP
24|DH 2048 (256 subgroup) MODP
5|DH 1536 MODP
`,
'ikev2-policy':`@
default|Set a command to its defaults
exit|Exit from crypto ikev2 policy sub mode
match|Match values of local fields
no|Negate a command or set its defaults
proposal|Specify Proposal
@proposal
WORD|Specify Proposal
`,
'ikev2-keyring':`@
default|Set a command to its defaults
exit|Exit from crypto ikev2 keyring sub mode
no|Negate a command or set its defaults
peer|Configure a Peer and associated keys
@peer
WORD|Name of peer
`,
'ikev2-keyring-peer':`@
address|IP address of the peer
default|Set a command to its defaults
description|Specify a description of this peer
exit|Exit from crypto ikev2 keyring peer sub mode
hostname|Hostname of peer
identity|Specify IKE identity of the peer
no|Negate a command or set its defaults
pre-shared-key|specify the keys
@address
A.B.C.D|IPv4 address of the peer
X:X:X:X::X/<0-128>|IPv6 prefix of the peer
@pre-shared-key
0|Specifies an UNENCRYPTED password will follow
6|Specifies an ENCRYPTED password will follow
LINE|The UNENCRYPTED (cleartext) user password
local|specify signing key
remote|specify verifying key
`,
'ikev2-profile':`@
aaa|AAA configuration
authentication|Set authentication method
config-exchange|config-exchange options
default|Set a command to its defaults
description|Specify a description of this profile
dpd|Enable IKE liveness check for peers
exit|Exit from crypto ikev2 profile sub mode
identity|Specify IKE identity to use
initial-contact|initial-contact processing options
ivrf|I-VRF of the profile
keyring|Keyring
lifetime|Set lifetime for ikev2 SAs
match|Match values of peer
nat|NAT-transparency
no|Negate a command or set its defaults
pki|Configure pki parameters
redirect|IKEv2 Redirect Mechanism for load-balancing
shutdown|Shut down the profile
virtual-template|Virtual-template for dynamic VTI
@authentication
local|Local authentication method
remote|Remote authentication method
@authentication local
ecdsa-sig|ECDSA Signature
eap|EAP authentication
pre-share|Pre-Shared Key
rsa-sig|RSA Signature
@authentication remote
eap|EAP authentication
ecdsa-sig|ECDSA Signature
pre-share|Pre-Shared Key
rsa-sig|RSA Signature
@match
address|Local address
certificate|Peer certificate attributes
fvrf|fvrf to be matched
identity|Peer identity
@match identity
remote|peer identity
@match identity remote
address|IP Address(es)
email|Email Address(es)
fqdn|Fully qualified domain name(s)
key-id|key-id opaque string
@keyring
aaa|AAA based keyring
local|Local keyring
`,
'cfg-crypto-trans':`@
default|Set a command to its defaults
exit|Exit from crypto transform configuration mode
mode|encapsulation mode (transport/tunnel)
no|Negate a command or set its defaults
@mode
transport|transport (payload encapsulation) mode
tunnel|tunnel (datagram encapsulation) mode
`,
'ipsec-profile':`@
default|Set a command to its defaults
description|Specify a description of this profile
dialer|Dialer related commands
exit|Exit from crypto ipsec profile sub mode
no|Negate a command or set its defaults
redundancy|Configure HA for this ipsec profile
responder-only|Do not initiate SAs from this device
set|Specify ipsec profile parameters
@set
ikev2-profile|Specify ikev2 Profile
isakmp-profile|Specify isakmp Profile
pfs|Specify pfs settings
security-association|Security association duration
transform-set|Specify list of transform sets in priority order
`,
track:`@
default|Set a command to its defaults
delay|Tracking delay
exit|Exit from tracking configuration mode
no|Negate a command or set its defaults
`
};
// besedilo → {pot: [[beseda, opis]]}
for(const k in window.IOSHELP){const T={};let cur='';
  window.IOSHELP[k].split('\n').forEach(l=>{if(!l.trim())return;if(l[0]==='@'){cur=l.slice(1).trim();T[cur]=T[cur]||[];return}
    const i=l.indexOf('|');const w=i<0?l:l.slice(0,i),d=i<0?'':l.slice(i+1);(T[cur]=T[cur]||[]).push(w===''?['|','Output modifiers']:[w,d])});
  window.IOSHELP[k]=T}
})();
