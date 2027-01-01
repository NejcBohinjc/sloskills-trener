/* Pomoč »?« kot na pravem Cisco IOS / IOS-XE (Catalyst 9000, ISR 4000).
   IOSHELP[način] = besedilo: vrstica »@pot« začne seznam za to pot (prazna = prva beseda), nato »beseda|opis«.
   Pot so polne ključne besede in nadomestki (A.B.C.D, WORD, <1-99> …), npr. »@ip route A.B.C.D«.
   Načini so kot ctxOf v app.js; router in router-af imata še protokol: router:ospf, router:eigrp (številka AS),
   router:eigrpn (imenovani EIGRP), router:bgp, router-af:eigrpn, router-af:bgp.
   Seznami so edini vir za »?« pri IOS: beseda, ki je tu ni, se ne izpiše (tudi če je v odgovoru vaje).
   Ukaz, ki ga v podnačinu ni, se poišče med globalnimi (config) – kot na napravi. Daljša nadaljevanja so v MORE. */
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
derived-config|Derived operating configuration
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
template|Template information
track|Tracking information
users|Display information about terminal lines
version|System hardware and software status
vlan|VTP VLAN status
vlans|Virtual LANs Information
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
tftp-server|Provide TFTP service for netload requests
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
private-config-encryption|Enable private config file encryption
prompt|Enable mode specific prompt
pt-vty-logging|Log significant VTY-Async events
scripting|scripting
sequence-numbers|Stamp logger messages with a sequence number
slave-coredump|slave-coredump
slave-log|Enable log capability of slave IPs
tcp-keepalives-in|Generate keepalives on idle incoming network connections
tcp-keepalives-out|Generate keepalives on idle outgoing network connections
tcp-small-servers|Enable small TCP servers (e.g., ECHO)
telnet-zeroidle|Set TCP window 0 when connection is idle
timestamps|Timestamp debug/log messages
udp-small-servers|Enable small UDP servers (e.g., ECHO)
unsupported-transceiver|enable support for third-party transceivers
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
@ip summary-address
eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
rip|Routing Information Protocol (RIP)
@ip summary-address eigrp
<1-65535>|Autonomous system number
@ip summary-address eigrp <1-65535>
A.B.C.D|IP address
A.B.C.D/nn|IP prefix <network>/<length>, e.g., 35.0.0.0/8
@ip summary-address eigrp <1-65535> A.B.C.D
A.B.C.D|IP network mask
@ip summary-address eigrp <1-65535> A.B.C.D A.B.C.D
<1-255>|Administrative distance
leak-map|Allow dynamic prefixes based on the leak-map
<cr>|<cr>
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
<0-4095>|group number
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
@standby <0-4095>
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
@standby <0-4095> authentication
WORD|Plain text authentication string (8 chars max)
md5|Use MD5 authentication
text|Plain text authentication
@standby <0-4095> authentication md5
key-chain|Set key chain
key-string|Set key string
@standby <0-4095> priority
<0-255>|Priority value
@standby <0-4095> ip
A.B.C.D|Virtual IP address
<cr>|<cr>
@standby <0-4095> preempt
delay|Wait before preempting
<cr>|<cr>
@standby <0-4095> track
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
// ---------- nadaljevanja ukazov ----------
// »=pot|cilj« = po tej poti veljajo isti seznami kot pri cilju (npr. po »ntp server X key 1« spet možnosti od »ntp server X«);
// <if> v poti = vmesnik s številko (GigabitEthernet1/0/1)
const LEV=`<0-7>|Logging severity level
alerts|Immediate action needed           (severity=1)
critical|Critical conditions               (severity=2)
debugging|Debugging messages                (severity=7)
emergencies|System is unusable                (severity=0)
errors|Error conditions                  (severity=3)
informational|Informational messages            (severity=6)
notifications|Normal but significant conditions (severity=5)
warnings|Warning conditions                (severity=4)`;
const CR='<cr>|<cr>';
const PIPE=`|Output modifiers
<cr>|<cr>`;
const AUTHN=`cache|Use Cached-group
enable|Use enable password for authentication.
group|Use Server-group
krb5|Use Kerberos 5 authentication.
line|Use line password for authentication.
local|Use local username authentication.
local-case|Use case-sensitive local username authentication.
none|NO authentication.`;
const AUTHZ=`cache|Use Cached-group
group|Use server-group.
if-authenticated|Succeed if user has authenticated.
krb5-instance|Use Kerberos instance privilege maps.
local|Use local database.
none|No authorization (always succeeds).`;
const PW=`0|Specifies an UNENCRYPTED password will follow
7|Specifies a HIDDEN password will follow
LINE|The UNENCRYPTED (cleartext) user password`;
const TS=`ah-md5-hmac|AH-HMAC-MD5 transform
ah-sha-hmac|AH-HMAC-SHA transform
ah-sha256-hmac|AH-HMAC-SHA256 transform
esp-md5-hmac|ESP transform using HMAC-MD5 auth
esp-sha-hmac|ESP transform using HMAC-SHA auth
esp-sha256-hmac|ESP transform using HMAC-SHA256 auth
esp-sha384-hmac|ESP transform using HMAC-SHA384 auth
esp-sha512-hmac|ESP transform using HMAC-SHA512 auth
<cr>|<cr>`;
const STDA=`@~
Hostname or A.B.C.D|Address to match
any|Any source host
host|A single host address
@~ Hostname or A.B.C.D
A.B.C.D|Wildcard bits
log|Log matches against this entry
<cr>|<cr>
@~ Hostname or A.B.C.D A.B.C.D
log|Log matches against this entry
<cr>|<cr>
@~ any
log|Log matches against this entry
<cr>|<cr>
@~ host
Hostname or A.B.C.D|Host address
@~ host Hostname or A.B.C.D
log|Log matches against this entry
<cr>|<cr>`;
const std=p=>STDA.split('\n').slice(4).join('\n').replace(/~/g,p),stdAll=p=>STDA.replace(/~/g,p);
const WEEK=(a,b)=>`<1-4>|Week number to ${a}
first|First week of the month
last|Last week of the month${b?'\n'+CR:''}`;
const RT=`<1-255>|Distance metric for this route
multicast|multicast route
name|Specify name of the next hop
permanent|permanent route
tag|Set tag for this route
track|Install route depending on tracked item
<cr>|<cr>`;
const RT2=RT.split('\n').slice(1).join('\n');
const NTPS=`burst|Send a burst when peer is reachable
iburst|Send a burst when peer is unreachable
key|Configure peer authentication key
maxpoll|Maximum poll interval
minpoll|Minimum poll interval
normal-sync|Disable rapid sync at startup
prefer|Prefer this peer when possible
source|Interface for source address
version|Configure NTP version
<cr>|<cr>`;
const ntp=(p,h)=>`@${p} ${h}
${NTPS}
@${p} ${h} key
<1-4294967295>|Peer key number
@${p} ${h} version
<1-4>|NTP version number
@${p} ${h} minpoll
<4-17>|Poll value in Log2
@${p} ${h} maxpoll
<4-17>|Poll value in Log2
@${p} ${h} source
${IF}
${['key <1-4294967295>','version <1-4>','minpoll <4-17>','maxpoll <4-17>','source <if>','prefer','burst','iburst','normal-sync'].map(x=>`=${p} ${h} ${x}|${p} ${h}`).join('\n')}`;
const OV=`interface|Specify interface for global address
pool|Name pool of global addresses`;
const OVL=`match-in-vrf|match incoming vrf
overload|Overload an address translation
vrf|Specify vrf
<cr>|<cr>`;
// EIGRP: metrika iz petih vrednosti
const EM=['<1-4294967295>|Bandwidth metric in Kbits per second','<0-4294967295>|EIGRP delay metric, in 10 microsecond units','<0-255>|EIGRP reliability metric where 255 is 100% reliable','<1-255>|EIGRP Effective bandwidth metric (Loading) where 255 is 100% loaded','<1-65535>|EIGRP MTU of the path'];
const emet=p=>EM.map((l,i)=>`@${[p,...EM.slice(0,i).map(x=>x.split('|')[0])].join(' ')}\n${l}`).join('\n');
const EMP=EM.map(x=>x.split('|')[0]).join(' ');
const RED=`metric|Metric for redistributed routes
route-map|Route map reference
<cr>|<cr>`;
const eigRed=['static','connected','bgp <1-4294967295>','eigrp <1-65535>','rip'].map(s=>`@redistribute ${s}\n${RED}\n=redistribute ${s} metric|redistribute ospf <1-65535> metric`).join('\n')+`
@redistribute bgp
<1-4294967295>|Autonomous system number
@redistribute eigrp
<1-65535>|Autonomous system number
@redistribute ospf <1-65535> route-map
WORD|Pointer to route-map entries
=redistribute ospf <1-65535> route-map WORD|redistribute ospf <1-65535>
=redistribute ospf <1-65535> metric ${EMP}|redistribute ospf <1-65535>
@redistribute ospf <1-65535> match
external|Redistribute OSPF external routes
internal|Redistribute OSPF internal routes
nssa-external|Redistribute OSPF NSSA external routes
=redistribute ospf <1-65535> match external|redistribute ospf <1-65535>
=redistribute ospf <1-65535> match internal|redistribute ospf <1-65535>
=redistribute ospf <1-65535> match nssa-external|redistribute ospf <1-65535>`;
const STUB=`@eigrp stub
connected|Do advertise connected routes
leak-map|Allow dynamic prefixes based on the leak-map
receive-only|Set receive only neighbor
redistributed|Do advertise redistributed routes
static|Do advertise static routes
summary|Do advertise summary routes
<cr>|<cr>
=eigrp stub connected|eigrp stub
=eigrp stub redistributed|eigrp stub
=eigrp stub static|eigrp stub
=eigrp stub summary|eigrp stub`;
const LB=`@maximum-paths
<1-32>|Number of paths
@variance
<1-128>|Metric variance multiplier`;
const MORE={
exec:`@|
append|Append redirected output to URL (URLs supporting append operation only)
begin|Begin with the line that matches
count|Count number of lines which match regexp
exclude|Exclude lines that match
format|Format the output using the specified spec file
include|Include lines that match
redirect|Redirect output to URL
section|Filter a section of output
tee|Copy output to URL
@| begin
LINE|Regular Expression
@| count
LINE|Regular Expression
@| exclude
LINE|Regular Expression
@| include
LINE|Regular Expression
@| section
exclude|Exclude section(s) of output
include|Include section(s) of output
LINE|Regular Expression
@| section exclude
LINE|Regular Expression
@| section include
LINE|Regular Expression
@ping WORD
data|specify data pattern
df-bit|enable do not fragment bit in IP header
dscp|Specify DSCP value in ASCII/Numeric
repeat|specify repeat count
size|specify datagram size
source|specify source address or name
timeout|specify timeout interval
tos|specify type of service value
validate|validate reply data
verbose|verbose output
<cr>|<cr>
@ping WORD source
A.B.C.D|Source address
${IF}
@ping WORD repeat
<1-2147483647>|repeat count
@ping WORD size
<36-18024>|Size
@ping WORD timeout
<0-3600>|timeout in seconds
=ping WORD source A.B.C.D|ping WORD
=ping WORD source <if>|ping WORD
=ping WORD repeat <1-2147483647>|ping WORD
=ping WORD size <36-18024>|ping WORD
=ping WORD timeout <0-3600>|ping WORD
=ping WORD df-bit|ping WORD
=ping WORD validate|ping WORD
=ping WORD verbose|ping WORD
@ping ip
WORD|Ping destination address or hostname
<cr>|<cr>
=ping ip WORD|ping WORD
@traceroute WORD
numeric|display numeric address
port|specify port number
probe|specify number of probes per hop
source|specify source address or name
timeout|specify time out
ttl|specify minimum and maximum ttl
<cr>|<cr>
@traceroute WORD source
A.B.C.D|Source address
${IF}
=traceroute WORD source A.B.C.D|traceroute WORD
=traceroute WORD source <if>|traceroute WORD
=traceroute WORD numeric|traceroute WORD
@show aaa
attributes|Show attributes supported by AAA subsystem
clients|Show Statistics for aaa clients
common-criteria|Show AAA common-criteria information
dead-criteria|Show AAA dead-criteria information
local|Show AAA local method options
method-lists|Show method lists
servers|Show statistics for aaa servers
sessions|Show AAA sessions as seen by AAA Session MIB
user|Show users active on the system
@show crypto key
mypubkey|Show public keys associated with this router
pubkey-chain|Show peer public keys
@show crypto key mypubkey
all|Show all public keys
ec|Show EC public keys
rsa|Show RSA public keys
@show key
chain|Display key chain information
@show key chain
WORD|key-chain name
${PIPE}
@show vlans
<1-4094>|Vlan ID
${PIPE}
@show lldp
entry|Information for specific neighbor entry
errors|LLDP computational errors and overflows
interface|LLDP interface status and configuration
neighbors|LLDP neighbor entries
traffic|LLDP statistics
${PIPE}
@show lldp neighbors
${IF}
detail|Show detailed information
${PIPE}
@show template
brief|Show brief information
interface|Show information on interface templates
service|Show information on service templates
${PIPE}
@show derived-config
interface|Show interface configuration
${PIPE}
@show derived-config interface
${IF}
@show derived-config interface <if>
${PIPE}
@show ip sla
configuration|IP SLAs Configuration
responder|IP SLAs Responder Information
schedule|IP SLAs Schedule information
statistics|IP SLAs Statistics
summary|IP SLAs Statistics Summary
@show ip sla statistics
<1-2147483647>|Entry Number
details|Detailed Output
${PIPE}
@show aaa common-criteria
policy|Show AAA common-criteria policy
@show aaa common-criteria policy
all|Show all the common-criteria policies
name|Show a specific common-criteria policy
@show aaa common-criteria policy name
WORD|Name of the policy
@show cdp
entry|Information for specific neighbor entry
interface|CDP interface status and configuration
neighbors|CDP neighbor entries
tlv|CDP optional TLVs
traffic|CDP statistics
${PIPE}
@show cdp neighbors
${IF}
detail|Show detailed information
${PIPE}
@show interfaces status
err-disabled|Show interface error disabled state
inactive|Show interface inactive state
module|Limit display to interfaces on module
${PIPE}
@show interfaces <if>
accounting|Show interface accounting
capabilities|Show interface capabilities information
counters|Show interface counters
description|Show interface description
etherchannel|Show interface etherchannel information
stats|Show interface packets & octets, in & out, by switching path
status|Show interface line status
switchport|Show interface switchport information
transceiver|Show interface transceiver
trunk|Show interface trunk information
${PIPE}
@show running-config interface
${IF}
@show running-config interface <if>
${PIPE}
@show lacp
<1-128>|Channel group number
counters|Traffic information
internal|Internal information
neighbor|Neighbor information
sys-id|LACP System ID
@show lacp neighbor
detail|Detail information
${PIPE}
@show errdisable
detect|Error disable detection
flap-values|Error disable flap values
recovery|Error disable recovery
@show errdisable recovery
${PIPE}
@show clock
detail|Display detailed information
${PIPE}
@show bgp
all|All address families
ipv4|Address family
ipv6|Address family
neighbors|Detailed information on TCP and BGP neighbor connections
summary|Summary of BGP neighbor status
vpnv4|Address family
${PIPE}
@show bgp ipv4
multicast|Address Family modifier
unicast|Address Family modifier
@show bgp ipv4 unicast
A.B.C.D|Network in the BGP routing table to display
neighbors|Detailed information on TCP and BGP neighbor connections
summary|Summary of BGP neighbor status
${PIPE}
@show ip dhcp snooping
binding|DHCP snooping bindings
database|DHCP snooping database agent
statistics|DHCP snooping statistics
${PIPE}
@show ip ospf database
adv-router|Advertising Router link states
asbr-summary|ASBR summary link states
database-summary|Summary of database
external|External link states
network|Network link states
nssa-external|NSSA External link states
opaque-area|Opaque Area link states
opaque-as|Opaque AS link states
opaque-link|Opaque Link-Local link states
router|Router link states
self-originate|Self-originated link states
summary|Network summary link states
${PIPE}
`,
config:`@interface <if>
${CR}
@interface range
${IF}
macro|macro keyword
@interface range <if>
,|comma
${CR}
@clock timezone
WORD|name of time zone
@clock timezone WORD
<-23 - 23>|Hours offset from UTC
@clock timezone WORD <-23 - 23>
<0-59>|Minutes offset from UTC
${CR}
@clock timezone WORD <-23 - 23> <0-59>
${CR}
@clock summer-time
WORD|name of time zone in summer
@clock summer-time WORD
date|Configure absolute summer time
recurring|Configure recurring summer time
@clock summer-time WORD date
<1-31>|Date to start
MONTH|Month to start
@clock summer-time WORD recurring
${WEEK('start',1)}
=clock summer-time WORD recurring <1-4>|clock summer-time WORD recurring last
=clock summer-time WORD recurring first|clock summer-time WORD recurring last
@clock summer-time WORD recurring last
DAY|Weekday to start
@clock summer-time WORD recurring last DAY
MONTH|Month to start
@clock summer-time WORD recurring last DAY MONTH
hh:mm|Time to start (hh:mm)
@clock summer-time WORD recurring last DAY MONTH hh:mm
${WEEK('end',0)}
=clock summer-time WORD recurring last DAY MONTH hh:mm last|#ctend
=clock summer-time WORD recurring last DAY MONTH hh:mm first|#ctend
=clock summer-time WORD recurring last DAY MONTH hh:mm <1-4>|#ctend
@#ctend
DAY|Weekday to end
@#ctend DAY
MONTH|Month to end
@#ctend DAY MONTH
hh:mm|Time to end (hh:mm)
@#ctend DAY MONTH hh:mm
<1-1440>|Offset to add in minutes
${CR}
@#ctend DAY MONTH hh:mm <1-1440>
${CR}
@aaa authentication
arap|Set authentication lists for arap.
attempts|Set the maximum number of login attempts
banner|Message to use when starting login/authentication.
dot1x|Set authentication lists for IEEE 802.1x.
enable|Set authentication list for enable.
fail-message|Message to use for failed login/authentication.
login|Set authentication lists for logins.
password-prompt|Text to use when prompting for a password
ppp|Set authentication lists for ppp.
suppress|Do not send access request for a specific type of user.
username-prompt|Text to use when prompting for a username
@aaa authentication login
WORD|Named authentication list (max 31 characters, longer will be rejected).
default|The default authentication list.
@aaa authentication login default
${AUTHN}
=aaa authentication login WORD|aaa authentication login default
@aaa authentication login default local
${AUTHN}
${CR}
@aaa authentication login default group
WORD|Server-group name
ldap|Use list of all LDAP hosts.
radius|Use list of all Radius hosts.
tacacs+|Use list of all Tacacs+ hosts.
=aaa authentication login default group radius|aaa authentication login default local
=aaa authentication login default group tacacs+|aaa authentication login default local
@aaa authorization
auth-proxy|For Authentication Proxy Services
cache|For AAA cache configuration
commands|For exec (shell) commands.
config-commands|For configuration mode commands.
configuration|For downloading configurations from AAA server
console|For enabling console authorization
exec|For starting an exec (shell).
network|For network services. (PPP, SLIP, ARAP)
reverse-access|For reverse access connections
template|Enable template authorization
@aaa authorization exec
WORD|Named authorization list (max 31 characters, longer will be rejected).
default|The default authorization list.
@aaa authorization exec default
${AUTHZ}
=aaa authorization exec WORD|aaa authorization exec default
@aaa authorization exec default local
${AUTHZ}
${CR}
@aaa common-criteria
policy|Common Criteria policy definition
@aaa common-criteria policy
WORD|Name of the policy
${std('access-list <1-99> permit')}
${std('access-list <1-99> deny')}
=access-list <1300-1999>|access-list <1-99>
=access-list <2000-2699>|access-list <100-199>
@banner motd
LINE|c banner-text c, where 'c' is a delimiting character
@banner login
LINE|c banner-text c, where 'c' is a delimiting character
@banner exec
LINE|c banner-text c, where 'c' is a delimiting character
@crypto ikev2 keyring
WORD|Name of IKEv2 Keyring
@crypto ikev2 profile
WORD|Name of IKEv2 Profile
@crypto ikev2 proposal
WORD|Name of IKEv2 proposal
default|Default IKEv2 proposal
@crypto ikev2 policy
WORD|Name of IKEv2 policy
default|Default IKEv2 policy
@crypto ipsec profile
WORD|Ipsec profile name
default|Default ipsec profile
@crypto ipsec transform-set WORD esp-aes
128|128 bit keys.
192|192 bit keys.
256|256 bit keys.
${TS}
@crypto ipsec transform-set WORD esp-aes 128
${TS}
=crypto ipsec transform-set WORD esp-aes 192|crypto ipsec transform-set WORD esp-aes 128
=crypto ipsec transform-set WORD esp-aes 256|crypto ipsec transform-set WORD esp-aes 128
@crypto key generate rsa general-keys modulus
<512-4096>|size of the key modulus [512-4096]
@ip arp
entry|ARP table entry configuration
gratuitous|Generate gratuitous ARP for PPP/SLIP peer addresses
incomplete|Incomplete ARP configuration
inspection|Arp Inspection configuration
proxy|Proxy ARP configuration
queue|ARP input packet queue size
@ip arp inspection
filter|Specify ARP acl to be applied
log-buffer|Log Buffer Configuration
smartlog|Smartlog all the logged pkts
validate|Validate addresses
vlan|Enable/Disable ARP Inspection on vlans
@ip arp inspection vlan
WORD|vlan range, example: 1,3-5,7,9-11
@ip arp inspection vlan WORD
logging|Configure type of logging
${CR}
@ip arp inspection validate
dst-mac|Validate destination MAC address
ip|Validate IP addresses
src-mac|Validate source MAC address
@ip default-gateway
A.B.C.D|IP address of default gateway
@ip dhcp excluded-address A.B.C.D
A.B.C.D|High IP address
${CR}
@ip dhcp excluded-address vrf
WORD|VRF name
@ip dhcp excluded-address vrf WORD
A.B.C.D|Low IP address
@ip dhcp excluded-address vrf WORD A.B.C.D
A.B.C.D|High IP address
${CR}
@ip dhcp snooping vlan
WORD|DHCP Snooping vlan first number or vlan range, example: 1,3-5,7,9-11
@ip dhcp snooping information
option|DHCP Snooping information option
@ip dhcp snooping information option
allow-untrusted|DHCP Snooping information option allow-untrusted
format|Option 82 information format
${CR}
@ip domain-name
WORD|Default domain name
vrf|Specify VRF
@ip name-server
A.B.C.D|Domain server IP address (maximum of 6)
X:X:X:X::X|Domain server IP address (maximum of 6)
vrf|Specify VRF
@ip nat inside source list
<1-2699>|Access list number for local addresses
WORD|Access list name for local addresses
@ip nat inside source list <1-2699>
${OV}
@ip nat inside source list <1-2699> interface
${IF}
@ip nat inside source list <1-2699> interface <if>
${OVL}
@ip nat inside source list <1-2699> interface <if> overload
${CR}
@ip nat inside source list <1-2699> pool
WORD|Pool name for global addresses
@ip nat inside source list <1-2699> pool WORD
${OVL}
@ip nat inside source list <1-2699> pool WORD overload
${CR}
=ip nat inside source list WORD|ip nat inside source list <1-2699>
@ip nat inside source static
A.B.C.D|Inside local IP address
esp|IPSec-ESP (Tunnel mode) support
network|Subnet translation
tcp|Transmission Control Protocol
udp|User Datagram Protocol
@ip nat inside source static A.B.C.D
A.B.C.D|Inside global IP address
interface|Specify interface for global address
@ip nat inside source static A.B.C.D A.B.C.D
extendable|Extend this translation when used
no-alias|Do not create an alias for the global address
no-payload|No translation of embedded address/port in the payload
redundancy|NAT redundancy operation
route-map|Specify route-map
vrf|Specify vrf
${CR}
@ip nat inside source static tcp
A.B.C.D|Inside local IP address
@ip nat inside source static tcp A.B.C.D
<1-65535>|Local UDP/TCP port
@ip nat inside source static tcp A.B.C.D <1-65535>
A.B.C.D|Inside global IP address
interface|Specify interface for global address
@ip nat inside source static tcp A.B.C.D <1-65535> A.B.C.D
<1-65535>|Global UDP/TCP port
@ip nat inside source static tcp A.B.C.D <1-65535> interface
${IF}
@ip nat inside source static tcp A.B.C.D <1-65535> interface <if>
<1-65535>|Global UDP/TCP port
@ip nat inside source static tcp A.B.C.D <1-65535> A.B.C.D <1-65535>
extendable|Extend this translation when used
no-alias|Do not create an alias for the global address
no-payload|No translation of embedded address/port in the payload
redundancy|NAT redundancy operation
route-map|Specify route-map
vrf|Specify vrf
${CR}
@ip nat inside source static tcp A.B.C.D <1-65535> A.B.C.D <1-65535> extendable
${CR}
=ip nat inside source static tcp A.B.C.D <1-65535> interface <if> <1-65535>|ip nat inside source static tcp A.B.C.D <1-65535> A.B.C.D <1-65535>
=ip nat inside source static udp|ip nat inside source static tcp
@ip nat pool WORD
A.B.C.D|Start IP address
netmask|Specify the network mask
prefix-length|Specify the prefix length
@ip nat pool WORD A.B.C.D
A.B.C.D|End IP address
@ip nat pool WORD A.B.C.D A.B.C.D
netmask|Specify the network mask
prefix-length|Specify the prefix length
@ip nat pool WORD A.B.C.D A.B.C.D netmask
A.B.C.D|Network mask
@ip nat pool WORD A.B.C.D A.B.C.D prefix-length
<1-32>|Prefix length
@ip route A.B.C.D A.B.C.D A.B.C.D
${RT}
@ip route A.B.C.D A.B.C.D <if>
A.B.C.D|Forwarding router's address
dhcp|Default gateway obtained from DHCP
${RT}
=ip route A.B.C.D A.B.C.D <if> A.B.C.D|ip route A.B.C.D A.B.C.D A.B.C.D
=ip route A.B.C.D A.B.C.D <if> <1-255>|ip route A.B.C.D A.B.C.D A.B.C.D <1-255>
@ip route A.B.C.D A.B.C.D A.B.C.D <1-255>
${RT2}
@ip route A.B.C.D A.B.C.D A.B.C.D name
WORD|Specify name of the next hop
@ip route A.B.C.D A.B.C.D A.B.C.D tag
<1-4294967295>|Tag value
@ip route A.B.C.D A.B.C.D A.B.C.D track
<1-1000>|tracked object number
=ip route A.B.C.D A.B.C.D A.B.C.D <1-255> track|ip route A.B.C.D A.B.C.D A.B.C.D track
=ip route A.B.C.D A.B.C.D A.B.C.D <1-255> name|ip route A.B.C.D A.B.C.D A.B.C.D name
@ipv6 route X:X:X:X::X/<0-128>
X:X:X:X::X|IPv6 address of next-hop
${IF}
@ipv6 route X:X:X:X::X/<0-128> X:X:X:X::X
<1-254>|Administrative distance
multicast|Route only usable by multicast
name|Specify name for route
permanent|permanent route
tag|Tag value
track|Install route depending on tracked item
unicast|Route only usable by unicast
${CR}
@ipv6 route X:X:X:X::X/<0-128> <if>
<1-254>|Administrative distance
X:X:X:X::X|IPv6 address of next-hop
name|Specify name for route
tag|Tag value
${CR}
=ipv6 route X:X:X:X::X/<0-128> <if> X:X:X:X::X|ipv6 route X:X:X:X::X/<0-128> X:X:X:X::X
@logging buffered
${LEV}
<4096-2147483647>|Logging buffer size
discriminator|Establish MD-Buffer association
filtered|Enable filtered logging
xml|Enable logging in XML to XML logging buffer
${CR}
@logging buffered <4096-2147483647>
${LEV}
discriminator|Establish MD-Buffer association
${CR}
@logging console
${LEV}
discriminator|Establish MD-Console association
filtered|Enable filtered logging
xml|Enable logging in XML
${CR}
@logging monitor
${LEV}
discriminator|Establish MD-Monitor association
filtered|Enable filtered logging
xml|Enable logging in XML
${CR}
@logging trap
${LEV}
${CR}
@logging host
Hostname or A.B.C.D|IP address of the syslog server
ipv6|Configure IPv6 syslog server
@logging host Hostname or A.B.C.D
discriminator|Specify a message discriminator identifier for this logging session
filtered|Enable filtered logging
sequence-num-session|Include session sequence number tag in syslog message
session-id|Specify syslog message session ID tagging
transport|Specify the transport protocol (default=UDP)
vrf|Set VRF option
xml|Enable logging in XML
${CR}
@logging source-interface
${IF}
@logging source-interface <if>
vrf|Specify the vrf of source interface for logging transactions
${CR}
@monitor
capture|Control Plane and Data Plane Capture
session|Configure a SPAN session
@monitor session
<1-66>|SPAN session number
@monitor session <1-66>
destination|SPAN destination interface or VLAN
filter|SPAN filter
source|SPAN source interface, VLAN
type|SPAN type
@monitor session <1-66> source
interface|SPAN source interface
remote|SPAN source Remote
vlan|SPAN source VLAN
@monitor session <1-66> source interface
${IF}
@monitor session <1-66> source interface <if>
,|Specify another range of interfaces
-|Specify a range of interfaces
both|Monitor received and transmitted traffic
rx|Monitor received traffic only
tx|Monitor transmitted traffic only
${CR}
@monitor session <1-66> source vlan
WORD|SPAN source VLAN
@monitor session <1-66> destination
interface|SPAN destination interface
remote|SPAN destination Remote
@monitor session <1-66> destination interface
${IF}
@monitor session <1-66> destination interface <if>
,|Specify another range of interfaces
-|Specify a range of interfaces
encapsulation|Set encapsulation for destination interface
ingress|Enable ingress traffic forwarding
${CR}
@ntp authentication-key
<1-4294967295>|Key number
@ntp authentication-key <1-4294967295>
cmac-aes-128|CMAC-AES-128 (digest length = 128 bits, key length = [16-32] bytes)
hmac-sha1|HMAC-SHA1 (digest length = 160 bits, key length = [1-32] bytes)
hmac-sha2-256|HMAC-SHA2-256 (digest length = 256 bits, key length = [1-32] bytes)
md5|MD5 authentication
sha1|SHA1 authentication
@ntp authentication-key <1-4294967295> md5
WORD|Authentication key
@ntp authentication-key <1-4294967295> md5 WORD
<0-4294967295>|Authentication key encryption type
${CR}
@ntp trusted-key
<1-4294967295>|Key number
${ntp('ntp server','Hostname or A.B.C.D')}
${ntp('ntp peer','Hostname or A.B.C.D')}
@service timestamps
debug|Timestamp debug messages
log|Timestamp log messages
${CR}
@service timestamps log
datetime|Timestamp with date and time
uptime|Timestamp with system uptime
${CR}
=service timestamps debug|service timestamps log
@snmp-server community
WORD|SNMP community string
@snmp-server community WORD
<1-99>|Std IP accesslist allowing access with this community string
<1300-1999>|Expanded IP accesslist allowing access with this community string
WORD|Access-list name
ipv6|Specify IPv6 Named Access-List
ro|Read-only access with this community string
rw|Read-write access with this community string
view|Restrict this community to a named MIB view
${CR}
@snmp-server location
LINE|The physical location of this node
@snmp-server contact
LINE|identification of the contact person for this managed node
@snmp-server enable
informs|Enable SNMP Informs
traps|Enable SNMP Traps
@snmp-server group
WORD|Name of the group
@snmp-server group WORD
v1|group using the v1 security model
v2c|group using the v2c security model
v3|group using the User Security Model (SNMPv3)
@snmp-server group WORD v3
auth|group using the authNoPriv Security Level
noauth|group using the noAuthNoPriv Security Level
priv|group using SNMPv3 authPriv security level
@snmp-server group WORD v3 priv
access|specify an access-list associated with this group
context|specify a context to associate these views for the group
match|context name match criteria
notify|specify a notify view for the group
read|specify a read view for the group
write|specify a write view for the group
${CR}
=snmp-server group WORD v3 auth|snmp-server group WORD v3 priv
=snmp-server group WORD v3 noauth|snmp-server group WORD v3 priv
@snmp-server user
WORD|Name of the user
@snmp-server user WORD
WORD|Group to which the user belongs
@snmp-server user WORD WORD
remote|Specify a remote SNMP entity to which the user belongs
v1|user using the v1 security model
v2c|user using the v2c security model
v3|user using the v3 security model
@snmp-server user WORD WORD v3
access|specify an access-list associated with this group
auth|authentication parameters for the user
encrypted|specifying passwords as MD5 or SHA digests
${CR}
@snmp-server user WORD WORD v3 auth
md5|Use HMAC MD5 algorithm for authentication
sha|Use HMAC SHA algorithm for authentication
@snmp-server user WORD WORD v3 auth sha
WORD|authentication password for user
=snmp-server user WORD WORD v3 auth md5|snmp-server user WORD WORD v3 auth sha
@snmp-server user WORD WORD v3 auth sha WORD
access|specify an access-list associated with this group
priv|encryption parameters for the user
${CR}
@snmp-server user WORD WORD v3 auth sha WORD priv
3des|Use 168 bit 3DES algorithm for encryption
aes|Use AES algorithm for encryption
des|Use 56 bit DES algorithm for encryption
@snmp-server user WORD WORD v3 auth sha WORD priv aes
128|Use 128 bit AES algorithm for encryption
192|Use 192 bit AES algorithm for encryption
256|Use 256 bit AES algorithm for encryption
@snmp-server user WORD WORD v3 auth sha WORD priv aes 128
WORD|privacy password for user
=snmp-server user WORD WORD v3 auth sha WORD priv aes 192|snmp-server user WORD WORD v3 auth sha WORD priv aes 128
=snmp-server user WORD WORD v3 auth sha WORD priv aes 256|snmp-server user WORD WORD v3 auth sha WORD priv aes 128
@snmp-server user WORD WORD v3 auth sha WORD priv aes 128 WORD
access|specify an access-list associated with this group
${CR}
@spanning-tree loopguard
default|Enable loopguard by default on all ports
@track <1-1000> interface
${IF}
@track <1-1000> interface <if>
ip|IP parameters
ipv6|IPv6 parameters
line-protocol|Track interface line-protocol
@track <1-1000> interface <if> line-protocol
${CR}
@track <1-1000> ip
route|IP route
sla|IP Service Level Agreement
@username WORD password
${PW}
=username WORD privilege <0-15> password|username WORD password
=username WORD privilege <0-15> secret|username WORD secret
@username WORD common-criteria-policy
WORD|Name of the common-criteria policy
@username WORD common-criteria-policy WORD
password|Specify the password for the user
privilege|Set user privilege level
secret|Specify the secret for the user
=username WORD common-criteria-policy WORD password|username WORD password
=username WORD common-criteria-policy WORD secret|username WORD secret
=username WORD privilege <0-15> common-criteria-policy|username WORD common-criteria-policy
@vtp mode client
mst|Set the mode for MST VTP instance.
unknown|Set the mode for unknown VTP instances.
vlan|Set the mode for VLAN VTP instance.
${CR}
=vtp mode server|vtp mode client
=vtp mode transparent|vtp mode client
=vtp mode off|vtp mode client
@vtp password WORD
hidden|Set the VTP password hidden option
secret|Specify the vtp password in encrypted form
${CR}
@ip tftp
blocksize|Specify TFTP client blocksize
min-timeout|Set minimum timeout period for retransmission
source-interface|Specify interface for source address in TFTP connections
@ip tftp source-interface
${IF}
@tftp-server
bootflash:|Allow URL TFTP load requests from bootflash:
flash:|Allow URL TFTP load requests from flash:
nvram:|Allow URL TFTP load requests from nvram:
@tftp-server bootflash:
<1-99>|IP access list of requesting hosts
<1300-1999>|IP expanded access list of requesting hosts
alias|Specify an alias for the filename
${CR}
=tftp-server flash:|tftp-server bootflash:
@login
block-for|Set quiet-mode active time period
delay|Set delay between successive fail login
on-failure|Set options for failed login attempt
on-success|Set options for successful login attempt
quiet-mode|Set quiet-mode options
@login block-for
<1-65535>|Time period in seconds
@login block-for <1-65535>
attempts|Set max number of fail attempts
@login block-for <1-65535> attempts
<1-65535>|Set max number of fail attempts
@login block-for <1-65535> attempts <1-65535>
within|Watch period for fail attempts
@login block-for <1-65535> attempts <1-65535> within
<1-65535>|Time period in seconds
@login on-failure
every|Periodicity of trap/syslog generated
log|Generate syslogs on failure logins
trap|Generate traps on failure logins
${CR}
@login on-success
every|Periodicity of trap/syslog generated
log|Generate syslogs on successful logins
trap|Generate traps on successful logins
${CR}
@login on-failure log
every|Periodicity of syslog generated
${CR}
@login on-success log
every|Periodicity of syslog generated
${CR}
@lldp
holdtime|Specify the holdtime (in sec) to be sent in packets
reinit|Delay (in sec) for LLDP initialization on any interface
run|Enable LLDP
timer|Specify the rate at which LLDP packets are sent (in sec)
tlv-select|Selection of LLDP TLVs to send
@cdp
advertise-v2|CDP sends version-2 advertisements
holdtime|Specify the holdtime (in sec) to be sent in packets
run|Enable CDP
source-interface|Insert the interface's IP in all CDP packets
timer|Specify the rate at which CDP packets are sent (in sec)
@ip http
access-class|Restrict http server access by access-class
authentication|Set http server authentication method
client|Set http client parameters
max-connections|Set maximum number of concurrent http server connections
path|Set base path for HTML
port|Set http server port
secure-server|Enable HTTP secure server
server|Enable http server
timeout-policy|Set http server time-out policy parameters
@ip prefix-list
WORD|Name of a prefix list
sequence-number|Include/exclude sequence numbers in NVGEN
@ip prefix-list WORD
deny|Specify packets to reject
description|Prefix-list specific description
permit|Specify packets to forward
seq|sequence number of an entry
@ip prefix-list WORD seq
<1-4294967294>|Sequence number
@ip prefix-list WORD seq <1-4294967294>
deny|Specify packets to reject
permit|Specify packets to forward
@ip prefix-list WORD permit
A.B.C.D/nn|IP prefix <network>/<length>, e.g., 35.0.0.0/8
@ip prefix-list WORD permit A.B.C.D/nn
ge|Minimum prefix length to be matched
le|Maximum prefix length to be matched
${CR}
=ip prefix-list WORD deny|ip prefix-list WORD permit
=ip prefix-list WORD seq <1-4294967294> permit|ip prefix-list WORD permit
=ip prefix-list WORD seq <1-4294967294> deny|ip prefix-list WORD permit
@ip sla
<1-2147483647>|Entry Number
enable|Enable Event Notifications
group|Group Configuration or Group Scheduling
key-chain|Use MD5 authentication for IP SLAs control message
logging|Enable Syslog
low-memory|Configure Low Water Memory Mark
reaction-configuration|IP SLAs Reaction-Configuration
reaction-trigger|IP SLAs Trigger Assignment
reset|IP SLAs Reset
responder|Enable IP SLAs Responder
restart|Restart An Active Entry
schedule|IP SLAs Entry Scheduling
@ip sla schedule
<1-2147483647>|Entry number
@ip sla schedule <1-2147483647>
ageout|How long to keep this Entry when inactive
life|Length of time to execute in seconds
recurring|Probe to be scheduled automatically every day
start-time|When to start this entry
${CR}
@ip sla schedule <1-2147483647> life
<0-2147483647>|Life seconds (default 3600)
forever|continue running forever
@ip sla schedule <1-2147483647> start-time
after|Start after a certain amount of time from now
hh:mm|Start time (hh:mm)
now|Start now
pending|Start pending
random|Start after a random interval
=ip sla schedule <1-2147483647> life forever|ip sla schedule <1-2147483647>
=ip sla schedule <1-2147483647> life <0-2147483647>|ip sla schedule <1-2147483647>
=ip sla schedule <1-2147483647> start-time now|ip sla schedule <1-2147483647>
@track <1-1000> ip sla
<1-2147483647>|Entry number
@track <1-1000> ip sla <1-2147483647>
reachability|Reachability
state|Return code state
${CR}
@track <1-1000> ip sla <1-2147483647> reachability
${CR}
@ip arp inspection validate src-mac
dst-mac|Validate destination MAC address
ip|Validate IP addresses
src-mac|Validate source MAC address
${CR}
=ip arp inspection validate dst-mac|ip arp inspection validate src-mac
=ip arp inspection validate ip|ip arp inspection validate src-mac
=ip arp inspection validate src-mac dst-mac|ip arp inspection validate src-mac
=ip arp inspection validate src-mac ip|ip arp inspection validate src-mac
`,
archive:`@
default|Set a command to its defaults
exit|Exit from archive configuration mode
log|Logging commands
maximum|maximum number of backup copies
no|Negate a command or set its defaults
path|path for backups
rollback|Rollback parameters
time-period|Period of time in minutes to automatically archive the running-config
write-memory|Enable automatic backup generation during write memory
@path
bootflash:|Write archive on bootflash: file system
flash:|Write archive on flash: file system
ftp:|Write archive on ftp: file system
http:|Write archive on http: file system
https:|Write archive on https: file system
scp:|Write archive on scp: file system
tftp:|Write archive on tftp: file system
@time-period
<1-525600>|Number of minutes to wait between archive creation
@maximum
<1-14>|maximum number of backup copies
`,
'ip-sla':`@
dhcp|DHCP Operation
dns|DNS Query Operation
exit|Exit Operation Configuration
ftp|FTP Operation
http|HTTP Operation
icmp-echo|ICMP Echo Operation
icmp-jitter|ICMP Jitter Operation
path-echo|Path Discovered ICMP Echo Operation
path-jitter|Path Discovered ICMP Jitter Operation
tcp-connect|TCP Connect Operation
udp-echo|UDP Echo Operation
udp-jitter|UDP Jitter Operation
@icmp-echo
Hostname or A.B.C.D|Destination IP address or hostname
X:X:X:X::X|Destination IPv6 address
@icmp-echo Hostname or A.B.C.D
source-interface|Source Interface (ingress icmp packet interface)
source-ip|Source address
${CR}
@icmp-echo Hostname or A.B.C.D source-interface
${IF}
`,
'ip-sla-echo':`@
data-pattern|Data Pattern
default|Set a command to its defaults
exit|Exit operation configuration
frequency|Frequency of an operation
history|History and Distribution Data
no|Negate a command or set its defaults
owner|Owner of Entry
request-data-size|Request data size
tag|User defined tag
threshold|Operation threshold in milliseconds
timeout|Timeout of an operation
tos|Type Of Service
verify-data|Verify data
vrf|Configure IP SLAs for a VPN Routing/Forwarding instance
@frequency
<1-604800>|Frequency in seconds (default 60)
@threshold
<0-60000>|Millisecond threshold value
@timeout
<0-604800000>|Timeout in milliseconds
`,
'cc-policy':`@
char-changes|Number of change characters between old and new passwords
copy|Copy the common criteria policy parameters from an existing policy
default|Set a command to its defaults
exit|Exit from common criteria policy configuration mode
lifetime|lifetime for the password
lower-case|Number of lower-case characters
max-length|Specify the maximum length of the password
min-length|Specify the minimum length of the password
no|Negate a command or set its defaults
numeric-count|Number of numeric characters
special-case|Number of special characters
upper-case|Number of upper-case characters
@char-changes
<1-127>|Number of change characters
@lower-case
<1-127>|Number of lower-case characters
@upper-case
<1-127>|Number of upper-case characters
@special-case
<1-127>|Number of special characters
@numeric-count
<1-127>|Number of numeric characters
@min-length
<1-127>|Minimum length of the password
@max-length
<1-127>|Maximum length of the password
@lifetime
day|lifetime in days
hour|lifetime in hours
minute|lifetime in minutes
month|lifetime in months
second|lifetime in seconds
year|lifetime in years
@lifetime month
<1-12>|Months
@lifetime day
<1-30>|Days
@lifetime year
<1-99>|Years
`,
if:`@cdp
enable|Enable CDP on interface
tlv|Enable the sending of particular CDP TLVs on interface
@lldp
med-tlv-select|Selection of LLDP MED TLVs to send
receive|Enable LLDP reception on interface
tlv-select|Selection of LLDP TLVs to send
transmit|Enable LLDP transmission on interface
@ip arp
gratuitous|Gratuitous ARP
inspection|Arp Inspection configuration
timeout|Set ARP cache timeout
@ip arp inspection
limit|Configure Rate limit of incoming ARP packets
trust|Configure Trust state
@ip arp inspection limit
none|No limit
rate|Rate Limit
@ip arp inspection limit rate
<0-2048>|Packets per second
@ip dhcp
client|Configure DHCP client parameters for this interface
relay|DHCP relay configuration parameters
server|Configure DHCP server parameters for this interface
snooping|DHCP Snooping
@ip dhcp snooping
information|DHCP Snooping information
limit|DHCP Snooping limit
trust|DHCP Snooping trust config
vlan|DHCP Snooping vlan
@ip dhcp snooping limit
rate|DHCP Snooping limit
@ip dhcp snooping limit rate
<1-2048>|DHCP snooping rate limit
@ip nat inside
${CR}
@ip nat outside
${CR}
@ip ospf authentication key-chain
LINE|Key-chain name
@ip ospf message-digest-key
<1-255>|Key ID
@ip ospf message-digest-key <1-255>
md5|Use MD5 algorithm
@ip ospf message-digest-key <1-255> md5
<0-7>|Encryption type (0 for not yet encrypted, 7 for proprietary)
LINE|The OSPF password (key) (maximum 16 characters)
@no channel-group
${CR}
@lacp rate
fast|Specifies that LACP packets are sent at the fast rate
normal|Specifies that LACP packets are sent at the normal rate
@lacp port-priority
<0-65535>|Priority value
@source
template|Get config from a template
@source template
WORD|Template name
@spanning-tree portfast edge
trunk|Enable portfast edge on the interface even in trunk mode
${CR}
@standby <0-4095> authentication md5 key-string
0|Specifies an UNENCRYPTED key string will follow
7|Specifies a HIDDEN key string will follow
WORD|Key string (64 chars max)
@standby <0-4095> authentication md5 key-string WORD
timeout|Set the key-string timeout
${CR}
@standby <0-4095> authentication md5 key-chain
WORD|Name of key-chain
@standby <0-4095> preempt delay
minimum|Delay at least this long
reload|Delay after reload
sync|Wait for IP redundancy clients
@standby <0-4095> timers
<1-254>|Hello interval in seconds
msec|Specify hello interval in milliseconds
@standby <0-4095> timers <1-254>
<2-255>|Hold time in seconds
@standby <0-4095> track <1-1000>
decrement|Priority decrement
shutdown|Shutdown group
${CR}
@standby <0-4095> track <1-1000> decrement
<1-255>|Decrement value
@storm-control broadcast level <0.00 - 100.00>
<0.00 - 100.00>|Enter falling threshold
${CR}
=storm-control multicast|storm-control broadcast
=storm-control unicast|storm-control broadcast
@switchport trunk allowed vlan add
WORD|VLAN IDs of the allowed VLANs when this port is in trunking mode
=switchport trunk allowed vlan remove|switchport trunk allowed vlan add
=switchport trunk allowed vlan except|switchport trunk allowed vlan add
@switchport voice
vlan|Vlan for voice traffic
@switchport voice vlan
<1-4094>|Vlan for voice traffic
dot1p|Priority tagged on PVID
name|Set VLAN when interface is in access mode
none|Don't tell telephone about voice vlan
untagged|Untagged on PVID
@tunnel protection ipsec profile
WORD|Ipsec profile
@tunnel protection ipsec profile WORD
isakmp-profile|Specify isakmp profile to use
shared|Share IPSec sockets with other tunnels
${CR}
@tunnel mode gre
ip|over IP
ipv6|over IPv6
multipoint|over IP (multipoint)
@tunnel mode ipsec
ipv4|over IPv4
ipv6|over IPv6
@vrrp <1-255> authentication md5
key-chain|Set key chain
key-string|Set key string
@vrrp <1-255> authentication md5 key-string
0|Specifies an UNENCRYPTED key string will follow
7|Specifies a HIDDEN key string will follow
WORD|Key string (64 chars max)
@vrrp <1-255> preempt
delay|Wait before preempting
${CR}
@vrrp <1-255> track
<1-1000>|Tracked object
@vrrp <1-255> track <1-1000>
decrement|Priority decrement
${CR}
`,
line:`@exec-timeout <0-35791>
<0-2147483>|Timeout in seconds
${CR}
@login authentication
WORD|Use an authentication list with this name.
default|Use the default authentication list.
@privilege level
<0-15>|Default privilege level for line
`,
'router:ospf':`=area A.B.C.D|area <0-4294967295>
@area <0-4294967295> authentication
message-digest|Use message-digest authentication
${CR}
@area <0-4294967295> range
A.B.C.D|IP address to match
@area <0-4294967295> range A.B.C.D
A.B.C.D|IP mask for address
@area <0-4294967295> range A.B.C.D A.B.C.D
advertise|Advertise this range (default)
cost|User specified metric for this range
not-advertise|DoNotAdvertise this range
${CR}
@area <0-4294967295> default-cost
<0-16777215>|Stub's advertised external route metric
@area <0-4294967295> default-cost <0-16777215>
${CR}
@area <0-4294967295> stub
no-ext-capability|Do not send domain specific capabilities into stub area
no-summary|Do not send summary LSA into stub area
${CR}
@area <0-4294967295> nssa
default-information-originate|Originate Type 7 default into NSSA area
no-redistribution|No redistribution into this NSSA area
no-summary|Do not send summary LSA into NSSA
translate|Translate LSA
${CR}
@auto-cost reference-bandwidth
<1-4294967>|The reference bandwidth in terms of Mbits per second
@default-information originate metric
<0-16777214>|OSPF default metric
@default-information originate metric-type
1|Set OSPF External Type 1 metrics
2|Set OSPF External Type 2 metrics
=default-information originate always|default-information originate
=default-information originate metric <0-16777214>|default-information originate
=default-information originate metric-type 1|default-information originate
=default-information originate metric-type 2|default-information originate
@redistribute eigrp <1-65535> metric
<0-16777214>|OSPF default metric
@redistribute eigrp <1-65535> metric-type
1|Set OSPF External Type 1 metrics
2|Set OSPF External Type 2 metrics
@redistribute eigrp <1-65535> tag
<0-4294967295>|32-bit tag value
@redistribute eigrp <1-65535> route-map
WORD|Pointer to route-map entries
=redistribute eigrp <1-65535> subnets|redistribute eigrp <1-65535>
=redistribute eigrp <1-65535> metric <0-16777214>|redistribute eigrp <1-65535>
=redistribute eigrp <1-65535> metric-type 1|redistribute eigrp <1-65535>
=redistribute eigrp <1-65535> metric-type 2|redistribute eigrp <1-65535>
=redistribute eigrp <1-65535> tag <0-4294967295>|redistribute eigrp <1-65535>
=redistribute eigrp <1-65535> route-map WORD|redistribute eigrp <1-65535>
=redistribute static|redistribute eigrp <1-65535>
=redistribute connected|redistribute eigrp <1-65535>
@redistribute bgp
<1-4294967295>|Autonomous system number
=redistribute bgp <1-4294967295>|redistribute eigrp <1-65535>
@maximum-paths
<1-32>|Number of paths
`,
'router:eigrp':`@network A.B.C.D A.B.C.D
${CR}
${emet('default-metric').split('\n').slice(2).join('\n')}
${emet('redistribute ospf <1-65535> metric')}
${eigRed}
${STUB}
${LB}
`,
'router:eigrpn':`@address-family ipv4 unicast autonomous-system <1-65535>
${CR}
`,
'router-af:eigrpn':`@network A.B.C.D A.B.C.D
${CR}
${STUB}
`,
'router-af-interface':`@authentication key-chain
WORD|name of key-chain
@authentication mode
hmac-sha-256|HMAC-SHA-256 Authentication
md5|Keyed message digest
@authentication mode hmac-sha-256
<0-7>|Encryption type (0 to disable encryption, 7 for proprietary)
LINE|password
@hello-interval
<1-65535>|Seconds between hello transmissions
@hold-time
<1-65535>|Seconds before neighbor is considered down
@bandwidth-percent
<1-999999>|Maximum bandwidth percentage that EIGRP may use
@summary-address A.B.C.D
A.B.C.D|Subnet mask
@summary-address A.B.C.D A.B.C.D
leak-map|Allow dynamic prefixes based on the leak-map
${CR}
`,
'router-af-topology':`${emet('redistribute ospf <1-65535> metric').split('\n').slice(2).join('\n')}
${emet('default-metric')}
${eigRed}
${LB}
`,
'router:bgp':`@neighbor A.B.C.D update-source
${IF}
@neighbor A.B.C.D ebgp-multihop
<1-255>|maximum hop count
${CR}
@neighbor A.B.C.D route-map
WORD|Name of route map
@neighbor A.B.C.D route-map WORD
in|Apply map to incoming routes
out|Apply map to outbound routes
@neighbor A.B.C.D prefix-list
WORD|Name of a prefix list
@neighbor A.B.C.D prefix-list WORD
in|Filter incoming updates
out|Filter outgoing updates
@neighbor A.B.C.D password
LINE|Password
@network A.B.C.D mask A.B.C.D
backdoor|Specify a BGP backdoor route
route-map|Route-map to modify the attributes
${CR}
@address-family
ipv4|Address family
ipv6|Address family
l2vpn|Address family
vpnv4|Address family
@address-family ipv4
multicast|Address Family modifier
unicast|Address Family modifier
vrf|Specify parameters for a VPN Routing/Forwarding instance
${CR}
@aggregate-address
A.B.C.D|Aggregate address
@aggregate-address A.B.C.D
A.B.C.D|Aggregate mask
@aggregate-address A.B.C.D A.B.C.D
as-set|Generate AS set path information
summary-only|Filter more specific routes from updates
${CR}
`,
'router-af:bgp':`@network A.B.C.D mask
A.B.C.D|Network mask
@network A.B.C.D mask A.B.C.D
backdoor|Specify a BGP backdoor route
route-map|Route-map to modify the attributes
${CR}
`,
rtr:`@passive-interface
${IF}
default|Suppress routing updates on all interfaces
`,
'std-nacl':`@no <1-2147483647>
${CR}
${std('permit')}
${std('deny')}
@<1-2147483647>
deny|Specify packets to reject
permit|Specify packets to forward
remark|Access list entry comment
=<1-2147483647> permit|permit
=<1-2147483647> deny|deny
=<1-2147483647> remark|remark
`,
'ext-nacl':`@<1-2147483647>
deny|Specify packets to reject
dynamic|Specify a DYNAMIC list of PERMITs or DENYs
evaluate|Evaluate an access list
permit|Specify packets to forward
remark|Access list entry comment
=<1-2147483647> permit|permit
=<1-2147483647> deny|deny
=<1-2147483647> remark|remark
`,
'dhcp-config':`@vrf
WORD|VRF name
@default-router Hostname or A.B.C.D
Hostname or A.B.C.D|Router's name or IP address
${CR}
=default-router Hostname or A.B.C.D Hostname or A.B.C.D|default-router Hostname or A.B.C.D
@dns-server Hostname or A.B.C.D
Hostname or A.B.C.D|Server's name or IP address
${CR}
=dns-server Hostname or A.B.C.D Hostname or A.B.C.D|dns-server Hostname or A.B.C.D
@lease <0-365>
<0-23>|Hours
${CR}
@lease <0-365> <0-23>
<0-59>|Minutes
${CR}
`,
'ikev2-keyring-peer':`@address A.B.C.D
A.B.C.D|specify mask
${CR}
`,
'ikev2-profile':`@keyring local
WORD|Keyring name
@match identity remote address
A.B.C.D|IPv4 address
X:X:X:X::X/<0-128>|IPv6 address prefix
@match identity remote address A.B.C.D
A.B.C.D|specify mask
${CR}
`,
'ipsec-profile':`@set ikev2-profile
WORD|IKEv2 Profile name
@set isakmp-profile
WORD|ISAKMP Profile name
@set transform-set
WORD|Proposal tag
@set transform-set WORD
WORD|Proposal tag
${CR}
@set pfs
group1|D-H Group1 (768-bit modp)
group14|D-H Group14 (2048-bit modp)
group15|D-H Group15 (3072-bit modp)
group16|D-H Group16 (4096-bit modp)
group19|D-H Group19 (256-bit ecp)
group2|D-H Group2 (1024-bit modp)
group20|D-H Group20 (384-bit ecp)
group21|D-H Group21 (521-bit ecp)
group24|D-H Group24 (2048-bit modp, 256 bit subgroup)
group5|D-H Group5 (1536-bit modp)
${CR}
`,
template:`@
aaa|Authentication, Authorization and Accounting.
access-session|Access Session specific Interface Configuration Commands
authentication|Auth Manager Interface Configuration Commands
default|Set a command to its defaults
description|Interface specific description
dot1x|Interface Config Commands for IEEE 802.1X
exit|Exit from template configuration mode
ip|IP template config
keepalive|Enable keepalive
load-interval|Specify interval for load calculation for an interface
mab|MAC Authentication Bypass Interface Config Commands
no|Negate a command or set its defaults
service-policy|Configure CPL Service Policy
source|Get config from another source
spanning-tree|Spanning Tree Subsystem
storm-control|storm configuration
subscriber|Subscriber inactivity timeout value.
switchport|Set switching mode characteristics
@spanning-tree
bpdufilter|Don't send or receive BPDUs on this interface
bpduguard|Don't accept BPDUs on this interface
cost|Change an interface's spanning tree port path cost
guard|Change an interface's spanning tree guard mode
link-type|Specify a link type for spanning tree protocol use
port-priority|Change an interface's spanning tree port priority
portfast|Enable an interface to move directly to forwarding on link up
@spanning-tree portfast
disable|Disable portfast for this interface
edge|Enable portfast edge on the interface
network|Enable portfast network on the interface
trunk|Enable portfast on the interface even in trunk mode
<cr>|<cr>
@spanning-tree bpduguard
disable|Disable BPDU guard for this interface
enable|Enable BPDU guard for this interface
@spanning-tree bpduguard enable
<cr>|<cr>
`
};
// dodatne teme igre (UDLD, zasebni VLAN, IPv6, BFD, DMVPN, VRF, route-map, QoS, požarni zid, RADIUS, 802.1X, NetFlow …)
const EXNO=(kaj)=>`default|Set a command to its defaults
exit|Exit from ${kaj}
no|Negate a command or set its defaults`;
const DSCP=`<0-63>|Differentiated services codepoint value
af11|Match packets with AF11 dscp (001010)
af12|Match packets with AF12 dscp (001100)
af13|Match packets with AF13 dscp (001110)
af21|Match packets with AF21 dscp (010010)
af22|Match packets with AF22 dscp (010100)
af23|Match packets with AF23 dscp (010110)
af31|Match packets with AF31 dscp (011010)
af32|Match packets with AF32 dscp (011100)
af33|Match packets with AF33 dscp (011110)
af41|Match packets with AF41 dscp (100010)
af42|Match packets with AF42 dscp (100100)
af43|Match packets with AF43 dscp (100110)
cs1|Match packets with CS1(precedence 1) dscp (001000)
cs2|Match packets with CS2(precedence 2) dscp (010000)
cs3|Match packets with CS3(precedence 3) dscp (011000)
cs4|Match packets with CS4(precedence 4) dscp (100000)
cs5|Match packets with CS5(precedence 5) dscp (101000)
cs6|Match packets with CS6(precedence 6) dscp (110000)
cs7|Match packets with CS7(precedence 7) dscp (111000)
default|Match packets with default dscp (000000)
ef|Match packets with EF dscp (101110)`;
const V6SRC=`X:X:X:X::X/<0-128>|IPv6 source prefix x:x::y/<z>
any|Any source prefix
host|A single source host`,V6DST=`X:X:X:X::X/<0-128>|IPv6 destination prefix x:x::y/<z>
any|Any destination prefix
host|A single destination host`,V6END=`dscp|Match packets with given dscp value
fragments|Check non-initial fragments
log|Log matches against this entry
log-input|Log matches against this entry, including input
sequence|Sequence number for this entry
time-range|Specify a time-range
${CR}`;
const v6ace=a=>['ipv6'].map(k=>`@${a}
X:X:X:X::X/<0-128>|IPv6 source prefix x:x::y/<z>
any|Any source prefix
host|A single source host
icmp|Internet Control Message Protocol
ipv6|Any IPv6
tcp|Transmission Control Protocol
udp|User Datagram Protocol
@${a} ipv6
${V6SRC}
`+['any','X:X:X:X::X/<0-128>'].map(s=>`@${a} ipv6 ${s}
${V6DST}
`+['any','X:X:X:X::X/<0-128>'].map(t=>`@${a} ipv6 ${s} ${t}
${V6END}
`).join('')).join('')).join('');
const NOVO={
exec:`@show
authentication|Shows Auth Manager registrations or sessions
class-map|Show CPL Class Map
dmvpn|DMVPN information
flow|Flow information
monitor|Monitoring different system events
platform|Show platform information
policy-map|Show CPL Policy Map
power|Switch Power
radius|Shows radius information
route-map|route-map information
sdm|Switch database management
switch|show information about the stack ring
time-range|Time range
udld|UDLD information
vrf|VPN Routing/Forwarding instance information
zone|Zone information
@show ip
nhrp|NHRP information
prefix-list|List IP prefix lists
@show authentication
sessions|Show Auth Manager sessions
@show power
inline|Inline power
@show sdm
prefer|Show template info
@show mac
address-table|MAC forwarding table
@show mac address-table
address|Address to lookup in the table
aging-time|MAC address table aging parameters
count|Number of MAC addresses in the table
dynamic|List dynamic MAC addresses
interface|List MAC addresses on a specific interface
static|List static MAC addresses
vlan|List MAC addresses on a specific vlan
|
${CR}
@show mac address-table interface
${IF}
@show mac address-table interface <if>
|
${CR}
@show port-security interface
${IF}
@show port-security interface <if>
|
${CR}
@show ip arp
${IF}
inspection|Show info on ARP Inspection
|
${CR}
@show bfd neighbors
client|Show neighbors of a particular client
details|Details of neighbors
interface|Show neighbors on this interface
ipv4|Show IPv4 neighbors
ipv6|Show IPv6 neighbors
|
${CR}
@show bfd neighbors details
|
${CR}`,
config:`@
class-map|Configure CPL Class Map
flow|Global Flow configuration subcommands
policy-map|Configure QoS Policy Map
privilege|Command privilege parameters
radius|RADIUS server configuration command
route-map|Create route-map or enter route-map command mode
time-range|Define time range entries
udld|Configure global UDLD setting
vrf|VRF commands
zone|FW with zoning
zone-pair|Zone pair command
@udld
aggressive|Enable UDLD protocol in aggressive mode on fiber ports except when locally configured
enable|Enable UDLD protocol on fiber ports except when locally configured
message|Set UDLD message parameters
recovery|Time to wait before error disabled ports recover
@udld aggressive
${CR}
@udld enable
${CR}
@udld message
time|Set UDLD message time period
@udld message time
<1-90>|Time in seconds between sending of messages in steady state
@udld message time <1-90>
${CR}
@lacp
system-priority|LACP priority for the system
@lacp system-priority
<0-65535>|Priority value
@lacp system-priority <0-65535>
${CR}
@ipv6 route X:X:X:X::X/<0-128>
X:X:X:X::X|IPv6 address of next-hop
${IF}
@ipv6 dhcp
database|Configure IPv6 DHCP database agents
ping|Specify ping parameters used by IPv6 DHCP
pool|Configure IPv6 DHCP pool
relay|DHCPv6 relay agent parameters
@ipv6 dhcp pool
WORD|DHCP pool name
@ipv6 dhcp pool WORD
${CR}
@ipv6 access-list
WORD|User selected string identifying this access list
log-update|Control access list log updates
@ipv6 access-list WORD
${CR}
@ipv6 nd
cache|Cache entry
dad|Duplicate Address Detection
raguard|RA guard configuration
reachable-time|Set advertised reachability time
@ipv6 nd raguard
policy|Configure a policy for feature RA Guard
@ipv6 nd raguard policy
WORD|Specify a policy name
@ipv6 nd raguard policy WORD
${CR}
@ip nat translation
arp-ping-timeout|Specify timeout for WLAN-NAT ARP-Ping
dns-timeout|Specify timeout for NAT DNS flows
finrst-timeout|Specify timeout for NAT TCP flows after a FIN or RST
icmp-timeout|Specify timeout for NAT ICMP flows
max-entries|Specify maximum number of NAT entries
port-timeout|Specify timeout for NAT TCP/UDP port specific flows
syn-timeout|Specify timeout for NAT TCP flows after a SYN and no further data
tcp-timeout|Specify timeout for NAT TCP flows
timeout|Specify timeout for dynamic NAT translations
udp-timeout|Specify timeout for NAT UDP flows
@ip nat translation max-entries
<1-2147483647>|Number of entries
all-host|Specify maximum number of NAT entries for each host
all-vrf|Specify maximum number of NAT entries for each VRF
host|Specify per-host NAT entry limit
list|Specify access-list based NAT entry limit
vrf|Specify per-VRF NAT entry limit
@ip nat translation max-entries <1-2147483647>
${CR}
@ip nat translation tcp-timeout
<0-536870>|Timeout in seconds
never|Never timeout
@ip nat translation tcp-timeout <0-536870>
${CR}
@crypto ikev2 dpd
<10-3600>|DPD R-U-THERE interval
@crypto ikev2 dpd <10-3600>
<2-60>|DPD Retry Interval
@crypto ikev2 dpd <10-3600> <2-60>
on-demand|Send DPD queries only as needed
periodic|Send DPD queries at regular intervals
@crypto ikev2 dpd <10-3600> <2-60> on-demand
${CR}
@crypto ikev2 dpd <10-3600> <2-60> periodic
${CR}
@ip route static
adjust-time|Configure ip static route adjustment time
bfd|BFD configuration commands
install-routes-recurse-via-nexthop|Allow recursive static route installation if NH is also a static route
@ip route static bfd
A.B.C.D|IPv4 address of destination
${IF}
vrf|Configure static route for a VPN Routing/Forwarding instance
@ip route static bfd <if>
A.B.C.D|IPv4 address of nexthop
@ip route static bfd <if> A.B.C.D
group|Assign BFD group
log|log bfd events
passive|Specify this interface/nexthop as passive
unassociate|Do not associate static routes with BFD session
${CR}
@vrf
definition|VRF definition commands
forwarding|VRF forwarding commands
@vrf definition
WORD|VRF name
@vrf definition WORD
${CR}
@route-map
WORD|Route map tag
@route-map WORD
<0-65535>|Sequence to insert to/delete from existing route-map entry
deny|Route map denies set operations
permit|Route map permits set operations
ordering-seq|Named ordering sequence
${CR}
@route-map WORD permit
<0-65535>|Sequence to insert to/delete from existing route-map entry
${CR}
@route-map WORD permit <0-65535>
${CR}
@route-map WORD deny
<0-65535>|Sequence to insert to/delete from existing route-map entry
${CR}
@route-map WORD deny <0-65535>
${CR}
@class-map
WORD|class-map name
match-all|Logical-AND all matching statements under this classmap
match-any|Logical-OR all matching statements under this classmap
type|Configure CPL Class Map
@class-map WORD
${CR}
@class-map match-all
WORD|class-map name
@class-map match-all WORD
${CR}
@class-map match-any
WORD|class-map name
@class-map match-any WORD
${CR}
@class-map type
control|Configure a control policy class-map
inspect|Configure CPL inspect class-map
site-manager|site manager class-map
@class-map type inspect
WORD|class-map name
match-all|Logical-AND all matching statements under this classmap
match-any|Logical-OR all matching statements under this classmap
@class-map type inspect match-any
WORD|class-map name
@class-map type inspect match-any WORD
${CR}
@class-map type inspect match-all
WORD|class-map name
@class-map type inspect match-all WORD
${CR}
@policy-map
WORD|policy-map name
type|type of the policy-map
@policy-map WORD
${CR}
@policy-map type
control|Configure a control policy policy-map
inspect|Configure a Firewall Policy Map
@policy-map type inspect
WORD|policy-map name
@policy-map type inspect WORD
${CR}
@zone
security|Security zone
@zone security
WORD|Name of security zone
@zone security WORD
${CR}
@zone-pair
security|Zone-pair name
@zone-pair security
WORD|Name of zone-pair
@zone-pair security WORD
source|Source zone
@zone-pair security WORD source
WORD|Name of source zone
default|System-defined zone
self|System-defined zone
@zone-pair security WORD source WORD
destination|Destination zone
@zone-pair security WORD source WORD destination
WORD|Name of destination zone
default|System-defined zone
self|System-defined zone
@zone-pair security WORD source WORD destination WORD
${CR}
@time-range
WORD|Time range name
@time-range WORD
${CR}
@ip source
binding|IP source binding
@ip source binding
H.H.H|binding MAC address
@ip source binding H.H.H
vlan|binding VLAN
@ip source binding H.H.H vlan
<1-4094>|binding VLAN number
@ip source binding H.H.H vlan <1-4094>
A.B.C.D|binding IP address
@ip source binding H.H.H vlan <1-4094> A.B.C.D
interface|binding interface
@ip source binding H.H.H vlan <1-4094> A.B.C.D interface
${IF}
@ip source binding H.H.H vlan <1-4094> A.B.C.D interface <if>
${CR}
@ip
source|IP source guard configuration
@radius
filter|Packet filter configuration
server|Server configuration
@radius server
WORD|Name for the radius server configuration
@radius server WORD
${CR}
@aaa authentication login default group
WORD|Server-group name
ldap|Use list of all LDAP hosts.
radius|Use list of all Radius hosts.
tacacs+|Use list of all Tacacs+ hosts.
@aaa authentication login default group radius
cache|Use Cached-group
enable|Use enable password for authentication.
group|Use Server-group
line|Use line password for authentication.
local|Use local username authentication.
local-case|Use case-sensitive local username authentication.
none|NO authentication.
${CR}
@aaa authentication login default group radius local
enable|Use enable password for authentication.
group|Use Server-group
line|Use line password for authentication.
none|NO authentication.
${CR}
@aaa authentication
dot1x|Set authentication lists for IEEE 802.1x.
@aaa authentication dot1x
WORD|Named authentication list (max 31 characters, longer will be rejected).
default|The default authentication list.
@aaa authentication dot1x default
cache|Use Cached-group
group|Use Server-group
local|Use local username authentication.
@aaa authentication dot1x default group
WORD|Server-group name
ldap|Use list of all LDAP hosts.
radius|Use list of all Radius hosts.
@aaa authentication dot1x default group radius
cache|Use Cached-group
group|Use Server-group
local|Use local username authentication.
${CR}
@dot1x
credentials|Configure 802.1X credentials profiles
guest-vlan|Configure Guest Vlan and 802.1x Supplicant behavior
supplicant|Configure 802.1X supplicant parameters
system-auth-control|Enable or Disable SysAuthControl
test|Configure dot1x test related parameters
@dot1x system-auth-control
${CR}
@privilege
configure|Global configuration mode
exec|Exec mode
interface|Interface configuration mode
line|Line configuration mode
router|Router configuration mode
@privilege exec
all|All suboption will be set to the samelevel
level|Set privilege level of command
reset|Reset privilege level of command
@privilege exec level
<0-15>|Privilege level
@privilege exec level <0-15>
LINE|Initial keywords of the command to modify
@flow
exporter|Define a Flow Exporter
file|Flow file export configuration
hardware|Configure hardware flow
monitor|Define a Flow Monitor
record|Define a Flow Record
@flow exporter
WORD|Flow Exporter name
@flow exporter WORD
${CR}
@flow monitor
WORD|Flow Monitor name
@flow monitor WORD
${CR}`,
if:`@
access-session|Access Session specific Interface Configuration Commands
authentication|Auth Manager Interface Configuration Commands
device-tracking|Configure device-tracking on the interface
port-channel|Etherchannel/port bundling configuration
service-policy|Configure CPL Service Policy
udld|Configure UDLD enabled or disabled and ignore global UDLD setting
vrf|VPN Routing/Forwarding parameters on the interface
zone-member|Apply zone name
@ip
flow|NetFlow related commands
mtu|Set IP Maximum Transmission Unit
nhrp|NHRP interface subcommands
policy|Enable policy routing
proxy-arp|Enable proxy ARP
redirects|Enable sending ICMP Redirect messages
tcp|TCP interface commands
verify|Enable per packet validation
@ip mtu
<68-9000>|MTU (bytes)
@ip mtu <68-9000>
${CR}
@ip proxy-arp
${CR}
@ip redirects
${CR}
@ip tcp
adjust-mss|Adjust the mss of transit packets
compression-connections|Maximum number of compressed connections
header-compression|Enable TCP header compression
@ip tcp adjust-mss
<500-1460>|Maximum segment size in bytes
@ip tcp adjust-mss <500-1460>
${CR}
@ip policy
route-map|Policy route map
@ip policy route-map
WORD|Route map name
@ip policy route-map WORD
${CR}
@ip flow
egress|Enable outbound NetFlow
ingress|Enable inbound NetFlow
monitor|Apply a Flow Monitor
@ip flow monitor
WORD|Flow Monitor name
@ip flow monitor WORD
input|Apply Flow Monitor on input traffic
output|Apply Flow Monitor on output traffic
sampler|Optional sampler to apply to this Flow Monitor
@ip flow monitor WORD input
${CR}
@ip flow monitor WORD output
${CR}
@ip verify
source|verify source
unicast|Enable per packet validation for unicast
@ip verify source
mac-check|Verify source MAC address
tracking|Verify source with tracking
${CR}
@ip verify unicast
notification|Drop-rate notification configuration
source|Validation of source address
@ip verify unicast source
reachable-via|Specify reachability check to apply to the source address
@ip verify unicast source reachable-via
any|Source is reachable via any interface
rx|Source is reachable via interface on which packet was received
@ip verify unicast source reachable-via rx
<1-199>|A standard IP access list number
<1300-2699>|A standard IP expanded access list number
allow-default|Allow default route to match when checking source address
allow-self-ping|Allow router to ping itself (opens vulnerability in verification)
l2-src|Check packets arrive with correct L2 source address
${CR}
@ip verify unicast source reachable-via rx allow-default
<1-199>|A standard IP access list number
<1300-2699>|A standard IP expanded access list number
allow-self-ping|Allow router to ping itself (opens vulnerability in verification)
${CR}
@ip nhrp
attribute|NHRP attribute
authentication|Authentication string
event-publisher|Enable NHRP smart spoke feature
group|NHRP group name
holdtime|Advertised holdtime
interest|Specify an access list
map|Map dest IP addresses to NBMA addresses
max-send|Rate limit NHRP traffic
network-id|NBMA network identifier
nhs|Specify a next hop server
redirect|Enable NHRP redirect traffic indication
registration|Settings for registration packets.
responder|Responder interface
server-only|Disable NHRP requests
shortcut|Enable shortcut switching
trigger-svc|Create NHRP cut-through based on traffic load
@ip nhrp network-id
<1-4294967295>|Network identifier
@ip nhrp network-id <1-4294967295>
${CR}
@ip nhrp map
A.B.C.D|IP address of destination
group|NHRP group mapping
multicast|Use this NBMA mapping for broadcasts/multicasts
@ip nhrp map multicast
A.B.C.D|IP NBMA address
X:X:X:X::X|IPv6 NBMA address
dynamic|Dynamically learn destinations from client registrations on hub
@ip nhrp map multicast dynamic
${CR}
@ip nhrp redirect
timeout|Interval to send redirects to same source/destination
${CR}
@ip nhrp shortcut
${CR}
@ip nhrp nhs
A.B.C.D|IP address of NHS
cluster|Cluster to which NHS belongs
dynamic|Dynamically learn NHS protocol address
fallback|Fallback time
@ip nhrp nhs A.B.C.D
cluster|Cluster to which NHS belongs
nbma|NBMA address or FQDN
priority|Priority of NHS
${CR}
@ip nhrp nhs A.B.C.D nbma
A.B.C.D|IPv4 NBMA address
WORD|NBMA FQDN string
X:X:X:X::X|IPv6 NBMA address
@ip nhrp nhs A.B.C.D nbma A.B.C.D
cluster|Cluster to which NHS belongs
multicast|Use this NBMA mapping for broadcasts/multicasts
priority|Priority of NHS
${CR}
@ip nhrp nhs A.B.C.D nbma A.B.C.D multicast
cluster|Cluster to which NHS belongs
priority|Priority of NHS
${CR}
@udld
port|Enable UDLD protocol on this interface
@udld port
aggressive|Enable UDLD protocol in aggressive mode on this interface
disable|Disable UDLD protocol on this interface
${CR}
@udld port aggressive
${CR}
@port-channel
load-defer|Enable port-channel load deferral
min-links|Minimum number of bundled ports needed before this port channel can come up
port|Port Channel port mode
standalone-disable|Standalone Disable
@port-channel min-links
<2-8>|Minimum number of bundled ports needed before this port channel can come up.
@port-channel min-links <2-8>
${CR}
@switchport nonegotiate
${CR}
@switchport protected
${CR}
@switchport
private-vlan|Set the private VLAN configuration
@switchport block
multicast|Block unknown multicast addresses
unicast|Block unknown unicast addresses
@switchport block multicast
${CR}
@switchport block unicast
${CR}
@switchport mode private-vlan
host|Set the mode to private-vlan host
promiscuous|Set the mode to private-vlan promiscuous
trunk|Set the mode to private-vlan trunk
@switchport mode private-vlan host
${CR}
@switchport private-vlan
association|Set the private VLAN association
host-association|Set the private VLAN host association
mapping|Set the private VLAN promiscuous mapping
@switchport private-vlan host-association
<2-4094>|Primary normal range VLAN ID of the private VLAN port association
@switchport private-vlan host-association <2-4094>
<2-4094>|Secondary normal range VLAN ID of the private VLAN host port association
@switchport private-vlan host-association <2-4094> <2-4094>
${CR}
@standby <0-4095> preempt delay minimum
<0-3600>|Number of seconds for minimum delay
@standby <0-4095> preempt delay minimum <0-3600>
reload|Delay after reload
sync|Wait for IP redundancy clients
${CR}
@standby <0-4095> ipv6
X:X:X:X::X|IPv6 link-local address
X:X:X:X::X/<0-128>|IPv6 prefix
autoconfig|Obtain address using autoconfiguration
@standby <0-4095> ipv6 autoconfig
${CR}
@ipv6
dhcp|IPv6 DHCP interface subcommands
traffic-filter|Access control list for packets
@ipv6 dhcp
client|Act as an IPv6 DHCP client
relay|Act as an IPv6 DHCP relay agent
server|Act as an IPv6 DHCP server
@ipv6 dhcp server
WORD|Name of IPv6 DHCP pool
automatic|Automatically select IPv6 DHCP pool based on relay address
@ipv6 dhcp server WORD
allow-hint|Allow hint from client
preference|Configure IPv6 DHCP Server preference
rapid-commit|Enable Rapid-Commit
${CR}
@ipv6 nd
raguard|RA guard configuration
@ipv6 nd managed-config-flag
${CR}
@ipv6 nd raguard
attach-policy|Apply a policy for feature RA Guard
@ipv6 nd raguard attach-policy
WORD|Specify a policy name for feature RA Guard
vlan|Apply to VLAN(s)
@ipv6 nd raguard attach-policy WORD
vlan|Apply to VLAN(s)
${CR}
@ipv6 traffic-filter
WORD|Access-list name
@ipv6 traffic-filter WORD
in|inbound packets
out|outbound packets
@ipv6 traffic-filter WORD in
${CR}
@ipv6 traffic-filter WORD out
${CR}
@ipv6 ospf bfd
disable|Disable BFD on this interface
${CR}
@vrf
forwarding|Configure forwarding table
@vrf forwarding
WORD|VRF name
@vrf forwarding WORD
downstream|Set the downstream VRF
${CR}
@zone-member
security|Security zone
@zone-member security
WORD|Name of security zone
@zone-member security WORD
${CR}
@service-policy
input|Assign policy-map to the input of an interface
output|Assign policy-map to the output of an interface
type|Configure CPL Service Policy
@service-policy input
WORD|policy-map name
@service-policy input WORD
${CR}
@service-policy output
WORD|policy-map name
@service-policy output WORD
${CR}
@authentication
control-direction|Set the control-direction on the interface
event|Set action for authentication events
fallback|Enable the Webauth fallback mechanism
host-mode|Set the Host mode for authentication on this interface
open|Enable or Disable open access on this port
order|Add an authentication method to the order list
periodic|Enable or Disable Reauthentication for this port
port-control|Set the port-control value
priority|Add an authentication method to the priority list
timer|Set authentication timer values
violation|Configure action to take on security violations
@authentication port-control
auto|PortState will be set to AUTO
force-authorized|PortState set to Authorized
force-unauthorized|PortState set to UnAuthorized
@authentication port-control auto
${CR}
@access-session
closed|Enable or Disable closed access on this port
control-direction|Set the control-direction on the interface
host-mode|Set the Host mode for authentication on this interface
port-control|Set the port-control value
@access-session port-control
auto|PortState will be set to AUTO
force-authorized|PortState set to Authorized
force-unauthorized|PortState set to UnAuthorized
@access-session port-control auto
${CR}
@dot1x
authenticator|Configure authenticator parameters
credentials|Credentials profile configuration
max-reauth-req|Max No. of Reauthentication Attempts
max-req|Max No. of Retries
max-start|Max No. of EAPOL-Start requests
pae|Set 802.1x interface pae type
supplicant|Configure supplicant parameters
timeout|Various Timeouts
@dot1x pae
authenticator|Set pae type as Authenticator
both|Set pae type as both Supplicant and Authenticator
supplicant|Set pae type as Supplicant
@dot1x pae authenticator
${CR}`,
vlan:`@private-vlan
association|Configure association between private VLANs
community|Configure the VLAN as a community private VLAN
isolated|Configure the VLAN as an isolated private VLAN
primary|Configure the VLAN as a primary private VLAN
twoway-community|Configure the VLAN as a two way community private VLAN
@private-vlan isolated
${CR}
@private-vlan primary
${CR}
@private-vlan community
${CR}
@private-vlan association
WORD|VLAN IDs of the private VLANs to be configured
add|Add a VLAN to private VLAN list
remove|Remove a VLAN from private VLAN list
@private-vlan association WORD
${CR}`,
'router:ospf':`@max-metric
router-lsa|Maximum metric in self-originated router-LSAs
@max-metric router-lsa
external-lsa|Override external-lsa metric with max-metric value
include-stub|Set maximum metric for stub links in router-LSAs
on-startup|Set maximum metric temporarily after reboot
summary-lsa|Override summary-lsa metric with max-metric value
${CR}
@max-metric router-lsa on-startup
<5-86400>|Time, in seconds, router-LSAs are originated with max-metric
wait-for-bgp|Let BGP decide when to originate router-LSA with normal metric
@max-metric router-lsa on-startup <5-86400>
external-lsa|Override external-lsa metric with max-metric value
include-stub|Set maximum metric for stub links in router-LSAs
summary-lsa|Override summary-lsa metric with max-metric value
${CR}
@default-information originate metric <0-16777214>
always|Always advertise default route
metric-type|OSPF metric type for default routes
route-map|Route-map reference
${CR}
@default-information originate metric <0-16777214> metric-type
<1-2>|OSPF Link State type
@default-information originate metric <0-16777214> metric-type <1-2>
always|Always advertise default route
route-map|Route-map reference
${CR}
@default-information originate metric-type <1-2>
always|Always advertise default route
metric|OSPF default metric
route-map|Route-map reference
${CR}
@default-information originate metric-type <1-2> metric
<0-16777214>|OSPF default metric
@default-information originate metric-type <1-2> metric <0-16777214>
always|Always advertise default route
route-map|Route-map reference
${CR}`,
'router-af-interface':`@authentication mode hmac-sha-256 <0-7>
LINE|password
@hello-interval
<1-65535>|Seconds between hello transmissions
@hello-interval <1-65535>
${CR}
@hold-time
<1-65535>|Seconds before neighbor is considered down
@hold-time <1-65535>
${CR}`,
'router:bgp':`@neighbor A.B.C.D
fall-over|session fall on peer route lost
password|Set a password
route-map|Apply route map to neighbor
ttl-security|BGP ttl security check
@neighbor A.B.C.D password
<0-7>|Encryption type (0 to disable encryption, 7 for proprietary)
LINE|The password
@neighbor A.B.C.D ttl-security
hops|IP hops
@neighbor A.B.C.D ttl-security hops
<1-254>|maximum number of hops allowed
@neighbor A.B.C.D ttl-security hops <1-254>
${CR}
@neighbor A.B.C.D route-map
WORD|Name of route map
@neighbor A.B.C.D route-map WORD
in|Apply map to incoming routes
out|Apply map to outbound routes
@neighbor A.B.C.D route-map WORD in
${CR}
@neighbor A.B.C.D route-map WORD out
${CR}
@neighbor A.B.C.D fall-over
bfd|Use BFD to detect failure
route-map|Route map for peer route
${CR}
@neighbor A.B.C.D fall-over bfd
check-control-plane-failure|Check control plane failure
multi-hop|Force BFD multi-hop to detect failure
single-hop|Force BFD single-hop to detect failure
strict-mode|Enable BFD strict-mode
${CR}`,
'dhcp-config':`@host
A.B.C.D|Network number in dotted-decimal notation
@host A.B.C.D
/nn or A.B.C.D|Network mask or prefix length
${CR}
@host A.B.C.D /nn or A.B.C.D
${CR}
@client-identifier
WORD|Dotted-hex string (XX.XXXX.XXXX ...)
@client-identifier WORD
${CR}
@option
<0-254>|DHCP option code
@option <0-254>
ascii|Data is an NVT ASCII string
hex|Data is a hexadecimal string
instance|Option instance
ip|Data is one or more IP addresses
@option <0-254> ip
Hostname or A.B.C.D|Server's name or IP address
@option <0-254> ip Hostname or A.B.C.D
Hostname or A.B.C.D|Server's name or IP address
${CR}`,
dhcpv6:`@
accounting|Configure accounting
address|IPv6 address allocation
bootfile-url|Boot file URL (option 59)
dns-server|DNS servers
domain-name|Domain name to complete unqualified host names
import|Import options
information|Information refresh option
link-address|Link-address to match
nis|NIS server options
nisp|NISP server options
prefix-delegation|IPv6 prefix delegation
sip|SIP Servers options
sntp|SNTP server options
vendor-specific|Configure Vendor-specific option
${EXNO('DHCPv6 configuration mode')}
@address
prefix|IPv6 address prefix
@address prefix
WORD|General prefix name
X:X:X:X::X/<0-128>|IPv6 x:x::y/<z>
@address prefix X:X:X:X::X/<0-128>
lifetime|IPv6 address lifetimes
${CR}
@dns-server
X:X:X:X::X|Server's IPv6 address
@dns-server X:X:X:X::X
${CR}
@domain-name
WORD|Domain name
@domain-name WORD
${CR}`,
'nd-raguard':`@
device-role|Sets the role of the device attached to the port
hop-limit|Enables verification of the advertised hop count limit
managed-config-flag|Enables verification of the advertised M flag
match|Enables verification of RA contents
other-config-flag|Enables verification of the advertised O flag
router-preference|Enables verification of the advertised router preference
trusted-port|Setup trusted port
${EXNO('RA guard policy configuration mode')}
@device-role
host|Attached device is a host
monitor|Attached device is a monitor/sniffer
router|Attached device is a router
switch|Attached device is a switch
@device-role host
${CR}
@device-role router
${CR}`,
'ipv6-acl':`@
deny|Specify packets to reject
evaluate|Evaluate an access list
permit|Specify packets to forward
remark|Access list entry comment
sequence|Sequence number for this entry
${EXNO('access-list configuration mode')}
${v6ace('deny')}
${v6ace('permit')}`,
'time-range':`@
absolute|absolute time and date
periodic|periodic time and date
${EXNO('time-range configuration mode')}
@periodic
Friday|Friday
Monday|Monday
Saturday|Saturday
Sunday|Sunday
Thursday|Thursday
Tuesday|Tuesday
Wednesday|Wednesday
daily|Every day of the week
weekdays|Monday thru Friday
weekend|Saturday and Sunday
`+['daily','weekdays','weekend'].map(x=>`@periodic ${x}
hh:mm|Starting time
@periodic ${x} hh:mm
to|ending day and time
@periodic ${x} hh:mm to
hh:mm|Ending time - stays valid until beginning of next minute
@periodic ${x} hh:mm to hh:mm
${CR}
`).join(''),
'radius-server':`@
address|Specify the radius server address
automate-tester|Configure server automated testing.
backoff|Retry backoff pattern (Default is retransmits with constant delay)
dtls|Configure DTLS parameters
key|Per-server encryption key
non-standard|Attributes to be parsed that violate RADIUS standard
pac|Protected Access Credential key
retransmit|Number of retries to active server (overrides default)
timeout|Time to wait (in seconds) for this radius server to reply (overrides default)
${EXNO('RADIUS server configuration mode')}
@address
ipv4|IPv4 Address
ipv6|IPv6 Address
@address ipv4
Hostname or A.B.C.D|IPv4 Address of radius server
@address ipv4 Hostname or A.B.C.D
acct-port|UDP port for RADIUS acccounting server (default is 1646)
alias|1-8 aliases for this server (max. 8)
auth-port|UDP port for RADIUS authentication server (default is 1645)
${CR}
@address ipv4 Hostname or A.B.C.D auth-port
<0-65535>|Port number
@address ipv4 Hostname or A.B.C.D auth-port <0-65535>
acct-port|UDP port for RADIUS acccounting server (default is 1646)
${CR}
@address ipv4 Hostname or A.B.C.D auth-port <0-65535> acct-port
<0-65535>|Port number
@address ipv4 Hostname or A.B.C.D auth-port <0-65535> acct-port <0-65535>
${CR}
@key
0|Specifies an UNENCRYPTED key will follow
6|Specifies ENCRYPTED key will follow
7|Specifies HIDDEN key will follow
LINE|The UNENCRYPTED (cleartext) shared key`,
vrf:`@
address-family|Enter Address Family command mode
description|VRF specific description
rd|Specify Route Distinguisher
route-target|Specify Target VPN Extended Communities
vnet|Virtual NETworking configuration
vpn|Configure VPN ID as specified in rfc2685
${EXNO('VRF configuration mode')}
@rd
ASN:nn or IP-address:nn|VPN Route Distinguisher
@rd ASN:nn or IP-address:nn
${CR}
@address-family
ipv4|Address family
ipv6|Address family
@address-family ipv4
multicast|Address Family modifier
unicast|Address Family modifier
${CR}`,
'vrf-af':`@
exit-address-family|Exit from VRF address-family configuration mode
export|VRF export
import|VRF import
inter-as-hybrid|Inter AS hybrid mode
maximum|Set a limit
mdt|Backbone Multicast Distribution Tree
route-target|Specify Target VPN Extended Communities
${EXNO('VRF address-family configuration mode')}`,
'route-map':`@
continue|Continue on a different entry within the route-map
description|Route-map comment
help|Description of the interactive help system
match|Match values from routing table
set|Set values in destination routing protocol
${EXNO('route-map configuration mode')}
@match
additional-paths|BGP Add-Path match policies
as-path|Match BGP AS path list
community|Match BGP community list
interface|Match first hop interface of route
ip|IP specific information
ipv6|IPv6 specific information
length|Packet length
local-preference|Local preference for route
metric|Match metric of route
route-type|Match route-type of route
source-protocol|Match source-protocol of route
tag|Match tag of route
@match ip
address|Match address of route or match packet
next-hop|Match next-hop address of route
route-source|Match advertising source address of route
@match ip address
<1-199>|IP access-list number
<1300-2699>|IP access-list number (expanded range)
WORD|IP access-list name
prefix-list|Match entries of prefix-lists
${CR}
@match ip address WORD
WORD|IP access-list name
${CR}
@set
as-path|Prepend string for a BGP AS-path attribute
community|BGP community attribute
default|Set default information
extcommunity|BGP extended community attribute
global|Set to global routing table
interface|Output interface
ip|IP specific information
ipv6|IPv6 specific information
level|Where to import route
local-preference|BGP local preference path attribute
metric|Metric value for destination routing protocol
metric-type|Type of metric for destination routing protocol
origin|BGP origin code
tag|Tag value for destination routing protocol
vrf|Define VRF name
weight|BGP weight for routing table
@set local-preference
<0-4294967295>|Preference value
@set local-preference <0-4294967295>
${CR}
@set as-path
prepend|Prepend to the as-path
replace|Replace as-path
tag|Set the tag as an AS-path attribute
@set as-path prepend
<1-4294967295>|AS number
<1.0-XX.YY>|AS number
last-as|Prepend last AS to the as-path
`+[1,2,3,4].map(n=>`@set as-path prepend${' <1-4294967295>'.repeat(n)}
<1-4294967295>|AS number
<1.0-XX.YY>|AS number
${CR}
`).join('')+`@set ip
address|Specify IP address
default|Set default information
df|Set DF bit
global|global routing table
next-hop|Next hop address
precedence|Set precedence field
tos|Set type of service field
vrf|VRF name
@set ip next-hop
A.B.C.D|IP address of next hop
dynamic|application dynamically sets next hop
encapsulate|Encapsulation profile for VPN nexthop
peer-address|Use peer address (for BGP only)
recursive|Recursive next-hop
self|Use self address (for BGP only)
verify-availability|Verify if nexthop is reachable
@set ip next-hop A.B.C.D
A.B.C.D|IP address of next hop
${CR}`,
cmap:`@
description|Class-Map description
match|classification criteria
${EXNO('class-map configuration mode')}
@match
access-group|Access group
any|Any packets
class-map|Class map
cos|IEEE 802.1Q/ISL class of service/user priority values
destination-address|Destination address
dscp|Match DSCP in IPv4 and IPv6 packets
input-interface|Select an input interface to match
ip|IP specific values
not|Negate this match result
packet|Layer 3 Packet length
precedence|Match Precedence in IPv4 and IPv6 packets
protocol|Protocol
qos-group|Qos-group
source-address|Source address
vlan|VLANs to match
@match dscp
${DSCP}
@match ip
dscp|Match IP DSCP (DiffServ CodePoints)
precedence|Match IP precedence
rtp|Match RTP port nos
@match ip dscp
${DSCP}
`+['ef','cs3','af31'].flatMap(x=>['match dscp ','match ip dscp '].map(y=>`@${y}${x}
${DSCP}
${CR}
`)).join('')+`@match access-group
<1-2799>|Access list index
name|Named Access List
@match access-group name
WORD|Access List name
@match access-group name WORD
${CR}
@match protocol
dns|Domain Name Server lookup
ftp|File Transfer Protocol
h323|H323 Protocol
http|World Wide Web traffic
https|Secured HTTP
icmp|Internet Control Message
imap|Internet Message Access Protocol
ntp|Network Time Protocol
sip|Session Initiation Protocol
smtp|Simple Mail Transfer Protocol
ssh|Secured Shell
tcp|Transmission Control
telnet|Telnet
tftp|Trivial File Transfer Protocol
udp|User Datagram
@match protocol https
${CR}
@match protocol dns
${CR}
@match protocol http
${CR}`,
pmap:`@
class|policy criteria
description|Policy-Map description
${EXNO('policy-map configuration mode')}
@class
WORD|class-map name
class-default|System default class matching otherwise unclassified packets
type|type of the class-map
@class WORD
${CR}
@class class-default
${CR}
@class type
inspect|Configure CPL inspect class-map
@class type inspect
WORD|class-map name
@class type inspect WORD
${CR}`,
'pmap-c':`@
bandwidth|Bandwidth
class|policy criteria
drop|Drop all packets
fair-queue|Enable Flow-based Fair Queuing in this Class
inspect|Context-based Access Control Engine
netflow-sampler|NetFlow action
pass|Pass the packet
police|Police
priority|Strict Scheduling Priority for this Class
queue-limit|Queue Max Threshold for Tail Drop
random-detect|Enable Random Early Detection as drop policy
service-policy|Configure QoS Service Policy
set|Set QoS values
shape|Traffic Shaping
${EXNO('class action configuration mode')}
@class
WORD|class-map name
class-default|System default class matching otherwise unclassified packets
type|type of the class-map
@class WORD
${CR}
@class class-default
${CR}
@priority
<1-10000000>|Kilo Bits per second
level|Multi-Level Priority Queue
percent|% of total bandwidth
${CR}
@priority percent
<1-100>|Percentage
@priority percent <1-100>
<32-2000000>|Burst in bytes
${CR}
@bandwidth
<1-10000000>|Kilo Bits per second
percent|% of total Bandwidth
remaining|percent/ratio of the remaining bandwidth
@bandwidth percent
<1-100>|Percentage
@bandwidth percent <1-100>
${CR}
@fair-queue
<16-4096>|Number Dynamic Conversation Queues
${CR}
@shape
adaptive|Enable Traffic Shaping adaptation to BECN
average|configure token bucket: CIR (bps) [Bc (bits) [Be (bits)]], send out Bc only per interval
peak|configure token bucket: CIR (bps) [Bc (bits) [Be (bits)]], send out Bc+Be per interval
@shape average
<8000-100000000000>|Target Bit Rate (bits per second), the value needs to be multiple of 8000
percent|% of interface bandwidth for Committed information rate
@shape average <8000-100000000000>
<256-154400000>|bits per interval, sustained.
account|Overhead Accounting
${CR}
@service-policy
WORD|policy-map name
@service-policy WORD
${CR}
@police
<8000-100000000000>|Target Bit Rate (bits per second)
cir|Committed information rate
rate|Specify police rate
@police <8000-100000000000>
<1000-2000000000>|Burst bytes
bc|Conform burst
conform-action|action when rate is less than conform burst
pir|Peak Information Rate
${CR}
@police cir
<8000-100000000000>|Target Bit Rate (bits per second)
percent|% of interface bandwidth for Committed information rate
@police cir <8000-100000000000>
bc|Conform burst
conform-action|action when rate is less than conform burst
pir|Peak Information Rate
${CR}
@inspect
WORD|Parameter-map (inspect) specifying inspect parameters
${CR}
@drop
log|Log the dropped packet
${CR}
@drop log
${CR}`,
'pmap-c-police':`@
conform-action|action when rate is less than conform burst
exceed-action|action when rate is within conform and conform + exceed burst
violate-action|action when rate is greater than conform + exceed burst
${EXNO('police action configuration mode')}`,
'sec-zone':`@
description|Zone description
${EXNO('zone configuration mode')}`,
'sec-zone-pair':`@
description|Zone description
service-policy|Configure CPL Service Policy
${EXNO('zone-pair configuration mode')}
@service-policy
type|Configure CPL Service Policy
@service-policy type
inspect|Configure CBAC Service Policy
@service-policy type inspect
WORD|policy-map name
@service-policy type inspect WORD
${CR}`,
'flow-exporter':`@
description|Provide a description for this Flow Exporter
destination|Export destination configuration
dscp|Optional DSCP
export-protocol|Export protocol version
option|Select an option for exporting
output-features|Send export packets via the Cisco IOS output feature path
source|Originating interface
template|Flow Exporter template configuration
transport|Transport protocol
ttl|Optional TTL or hop limit
${EXNO('Flow Exporter configuration mode')}
@destination
Hostname or A.B.C.D|Destination IPv4 address or hostname
X:X:X:X::X|Destination IPv6 address
@destination Hostname or A.B.C.D
vrf|Optional VRF label
${CR}
@source
${IF}
@source <if>
${CR}
@transport
udp|UDP transport protocol
@transport udp
<1-65535>|Port value
@transport udp <1-65535>
${CR}`,
'flow-monitor':`@
cache|Configure Flow Cache parameters
description|Provide a description for this Flow Monitor
exporter|Add an Exporter to use to export records
record|Specify Flow Record to use to define Cache
statistics|Collect statistics
${EXNO('Flow Monitor configuration mode')}
@exporter
WORD|Flow Exporter name
@exporter WORD
${CR}
@record
WORD|Flow Record name
netflow|Traditional NetFlow collection schemes
netflow-original|Traditional IPv4 input NetFlow with origin ASs
@record netflow
ipv4|Traditional IPv4 NetFlow collection schemes
ipv6|Traditional IPv6 NetFlow collection schemes
@record netflow ipv4
as|AS aggregation schemes
original-input|Traditional IPv4 input NetFlow with ASs
original-output|Traditional IPv4 output NetFlow with ASs
prefix|Source and Destination Prefixes aggregation schemes
protocol-port|Protocol and Ports aggregation scheme
@record netflow ipv4 original-input
peer|Traditional IPv4 input NetFlow with peer ASs
${CR}`
};
for(const k in MORE)window.IOSHELP[k]=(window.IOSHELP[k]||'')+'\n'+MORE[k];
for(const k in NOVO)window.IOSHELP[k]=(window.IOSHELP[k]||'')+'\n'+NOVO[k];
// ponastavitev in brisanje (zavihek Ponastavi): clear, reload, erase, delete, configure replace, default interface
const VSEM=p=>`@${p}\naddress|address keyword\ninterface|interface keyword\n${CR}\n@${p} address\nH.H.H|48 bit mac address\n@${p} address H.H.H\ninterface|interface keyword\nvlan|VLAN keyword\n${CR}\n@${p} interface\n${IF}\n@${p} interface <if>\nvlan|VLAN keyword\n${CR}\n`;
const RST_BGP=t=>`@clear ip bgp ${t}
in|Soft reconfig inbound update
out|Soft reconfig outbound update
soft|Soft reconfig inbound and outbound updates
${CR}
@clear ip bgp ${t} soft
in|Soft reconfig inbound update
out|Soft reconfig outbound update
${CR}
@clear ip bgp ${t} in
prefix-filter|Push out prefix-list ORF and do inbound soft reconfig
${CR}
@clear ip bgp ${t} out
${CR}
`;
const RST_OSPF=(p,v)=>`@${p}
<1-65535>|${v} process ID number
counters|${v} counters
force-spf|Run SPF for ${v} process
process|Reset ${v} process
redistribution|Clear ${v} route redistribution
traffic|Clear ${v} traffic counters
@${p} <1-65535>
counters|${v} counters
force-spf|Run SPF for ${v} process
process|Reset ${v} process
redistribution|Clear ${v} route redistribution
traffic|Clear ${v} traffic counters
`+['','<1-65535> '].flatMap(n=>['counters','force-spf','process','redistribution','traffic'].map(k=>`@${p} ${n}${k}\n${CR}\n`)).join('');
const PONAST={
exec:`@clear
aaa|Clear AAA values
access-list|Clear access list statistical information
arp-cache|Clear the entire ARP cache
cdp|Reset cdp information
counters|Clear counters on one or all interfaces
crypto|Encryption subsystem
errdisable|Clear error-disabled state
interface|Clear the hardware logic on an interface
ip|IP
ipv6|IPv6
lacp|Clear LACP protocol information
line|Reset a terminal line
lldp|Clear lldp information
logging|Clear logging buffer
mac|MAC forwarding table
ospfv3|OSPFv3 clear commands
port-security|Clear secure addresses
spanning-tree|Clear spanning-tree counters
vtp|Clear VTP items
@clear aaa
local|Clear AAA Local method options
@clear aaa local
user|Clear AAA Local user
@clear aaa local user
fail-attempts|Clear failed attempts of local users
lockout|Clear lockout status of local users
${['fail-attempts','lockout'].map(k=>`@clear aaa local user ${k}
all|Clear all users
username|Clear a specific user
@clear aaa local user ${k} all
${CR}
@clear aaa local user ${k} username
WORD|User name
@clear aaa local user ${k} username WORD
${CR}
`).join('')}@clear access-list
counters|Clear access list counters
@clear access-list counters
<1-199>|Access list number
<1300-2699>|Access list number (expanded range)
WORD|Access list name
${CR}
@clear access-list counters <1-199>
${CR}
@clear access-list counters <1300-2699>
${CR}
@clear access-list counters WORD
${CR}
@clear arp-cache
A.B.C.D|IP address of ARP entry
interface|Clear the entire ARP cache on the interface
vrf|Clear the ARP cache of the VRF
${CR}
@clear arp-cache A.B.C.D
${CR}
@clear arp-cache interface
${IF}
@clear arp-cache interface <if>
${CR}
@clear cdp
counters|Clear cdp counters
table|Clear cdp table
@clear cdp counters
${CR}
@clear cdp table
${CR}
@clear lldp
counters|Clear lldp counters
table|Clear lldp table
@clear lldp counters
${CR}
@clear lldp table
${CR}
@clear lacp
counters|Clear LACP traffic counters
@clear lacp counters
${CR}
@clear counters
${IF}
${CR}
@clear counters <if>
${CR}
@clear crypto
ikev2|Clear IKEv2 SAs
isakmp|Flush the ISAKMP database
sa|Clear all crypto SAs
session|Clear crypto sessions (tunnels)
@clear crypto ikev2
sa|Clear IKEv2 SAs
stats|Clear IKEv2 statistics
@clear crypto ikev2 sa
fvrf|Clear IKEv2 SAs in a front-door VRF
local|Clear IKEv2 SAs matching the local address
remote|Clear IKEv2 SAs matching the remote address
${CR}
@clear crypto ikev2 sa remote
A.B.C.D|IPv4 address of remote peer
X:X:X:X::X|IPv6 address of remote peer
@clear crypto ikev2 sa remote A.B.C.D
${CR}
@clear crypto ikev2 sa local
A.B.C.D|IPv4 local address
@clear crypto ikev2 sa local A.B.C.D
${CR}
@clear crypto ikev2 stats
${CR}
@clear crypto isakmp
<0-32766>|connection id of SA
${CR}
@clear crypto isakmp <0-32766>
${CR}
@clear crypto sa
counters|Reset the SA counters
map|Clear all SAs for a given crypto map
peer|Clear all SAs for a given crypto peer
spi|Clear SA by SPI
vrf|VRF Routing/Forwarding instance
${CR}
@clear crypto sa counters
${CR}
@clear crypto sa peer
A.B.C.D|IP address of peer
@clear crypto sa peer A.B.C.D
${CR}
@clear crypto session
fvrf|Front-door VRF
ivrf|Inside VRF
local|Clear crypto sessions for a local crypto endpoint
remote|Clear crypto sessions for a remote IKE peer
${CR}
@clear crypto session remote
A.B.C.D|IPv4 address of remote peer
@clear crypto session remote A.B.C.D
port|Remote port
${CR}
@clear crypto session local
A.B.C.D|IPv4 local address
@clear crypto session local A.B.C.D
${CR}
@clear errdisable
interface|Interface keyword
@clear errdisable interface
${IF}
@clear errdisable interface <if>
vlan|Per-VLAN error-disabled state
@clear errdisable interface <if> vlan
WORD|VLAN list
${CR}
@clear errdisable interface <if> vlan WORD
${CR}
@clear interface
${IF}
@clear interface <if>
${CR}
@clear ip
access-list|Clear access list statistical information
arp|Clear ARP entries
bgp|Clear BGP connections
dhcp|Delete items from the DHCP database
eigrp|Clear IP-EIGRP
nat|Clear NAT
ospf|OSPF clear commands
prefix-list|Clear prefix-list counters
route|Delete route table entries
traffic|Clear IP traffic statistics
@clear ip access-list
counters|Clear access list counters
=clear ip access-list counters|clear access-list counters
@clear ip arp
A.B.C.D|IP address of ARP entry
inspection|ARP inspection
@clear ip arp A.B.C.D
${CR}
@clear ip arp inspection
log|Clear ARP inspection log buffer
statistics|Clear ARP inspection statistics
@clear ip arp inspection log
${CR}
@clear ip arp inspection statistics
vlan|Select VLAN(s)
${CR}
@clear ip bgp
*|Clear all peers
<1-4294967295>|Clear peers with the AS number
A.B.C.D|BGP neighbor address to clear
X:X:X:X::X|BGP neighbor address to clear
all|Clear all address families
external|Clear all external peers
peer-group|Clear all members of peer-group
${['*','<1-4294967295>','A.B.C.D','external'].map(RST_BGP).join('')}@clear ip dhcp
binding|DHCP address bindings
conflict|DHCP address conflicts
server|Miscellaneous DHCP server information
snooping|DHCP snooping
@clear ip dhcp binding
*|Clear all automatic bindings
A.B.C.D|Clear a specific binding
vrf|DHCP vrf bindings
@clear ip dhcp binding *
${CR}
@clear ip dhcp binding A.B.C.D
${CR}
@clear ip dhcp conflict
*|Clear all address conflicts
A.B.C.D|Clear a specific conflict
vrf|DHCP vrf conflicts
@clear ip dhcp conflict *
${CR}
@clear ip dhcp conflict A.B.C.D
${CR}
@clear ip dhcp server
statistics|Clear DHCP server statistics
@clear ip dhcp server statistics
${CR}
@clear ip dhcp snooping
binding|DHCP snooping bindings
database|DHCP snooping database agent
statistics|DHCP snooping statistics
@clear ip dhcp snooping statistics
${CR}
@clear ip dhcp snooping database
statistics|DHCP snooping database agent statistics
@clear ip dhcp snooping database statistics
${CR}
@clear ip dhcp snooping binding
*|Clear all DHCP snooping binding entries
A.B.C.D|IP address of the binding entry
interface|Binding entries on the interface
vlan|Binding entries in the VLAN
@clear ip dhcp snooping binding *
${CR}
@clear ip dhcp snooping binding A.B.C.D
${CR}
@clear ip dhcp snooping binding interface
${IF}
@clear ip dhcp snooping binding interface <if>
${CR}
@clear ip dhcp snooping binding vlan
<1-4094>|VLAN number
@clear ip dhcp snooping binding vlan <1-4094>
${CR}
@clear ip eigrp
<1-65535>|Autonomous System
neighbors|Clear IP-EIGRP neighbors
vrf|Select a VPN Routing/Forwarding instance
@clear ip eigrp <1-65535>
neighbors|Clear IP-EIGRP neighbors
=clear ip eigrp <1-65535> neighbors|clear ip eigrp neighbors
@clear ip eigrp neighbors
A.B.C.D|IP-EIGRP neighbor address
${IF}
soft|Resync with peers without adjacency reset
${CR}
@clear ip eigrp neighbors A.B.C.D
soft|Resync with peer without adjacency reset
${CR}
@clear ip eigrp neighbors A.B.C.D soft
${CR}
@clear ip eigrp neighbors <if>
soft|Resync with peers without adjacency reset
${CR}
@clear ip eigrp neighbors <if> soft
${CR}
@clear ip eigrp neighbors soft
${CR}
@clear ip nat
statistics|Clear translation statistics
translation|Clear dynamic translation
@clear ip nat statistics
${CR}
@clear ip nat translation
*|Delete all dynamic translations
inside|Inside addresses (and ports)
outside|Outside addresses (and ports)
tcp|Transmission Control Protocol
udp|User Datagram Protocol
vrf|Clear entries of VRF instance
@clear ip nat translation *
${CR}
@clear ip nat translation inside
A.B.C.D|Inside global IP address
@clear ip nat translation inside A.B.C.D
A.B.C.D|Inside local IP address
@clear ip nat translation inside A.B.C.D A.B.C.D
forced|Delete the translation even if it is in use
outside|Outside addresses (and ports)
${CR}
@clear ip nat translation inside A.B.C.D A.B.C.D forced
${CR}
${RST_OSPF('clear ip ospf','OSPF')}@clear ip prefix-list
WORD|Name of a prefix list
${CR}
@clear ip prefix-list WORD
${CR}
@clear ip route
*|Delete all routes
A.B.C.D|Destination network route to delete
vrf|Clear routes for a VPN Routing/Forwarding instance
@clear ip route *
${CR}
@clear ip route A.B.C.D
A.B.C.D|Destination network mask
${CR}
@clear ip route A.B.C.D A.B.C.D
${CR}
@clear ip traffic
${CR}
@clear ipv6
eigrp|Clear IPv6-EIGRP
neighbors|Clear IPv6 neighbors
ospf|Clear OSPF database
route|Clear IPv6 routes
@clear ipv6 eigrp
neighbors|Clear IPv6-EIGRP neighbors
@clear ipv6 eigrp neighbors
${CR}
@clear ipv6 neighbors
${CR}
${RST_OSPF('clear ipv6 ospf','OSPF')}@clear ipv6 route
*|Clear all IPv6 routes
X:X:X:X::X/<0-128>|IPv6 prefix
@clear ipv6 route *
${CR}
@clear ipv6 route X:X:X:X::X/<0-128>
${CR}
${RST_OSPF('clear ospfv3','OSPFv3')}@clear line
<0-530>|Line number
console|Primary terminal line
vty|Virtual terminal
@clear line <0-530>
${CR}
@clear line console
<0-0>|Line number
@clear line console <0-0>
${CR}
@clear line vty
<0-31>|Line number
@clear line vty <0-31>
${CR}
@clear logging
${CR}
@clear mac
address-table|MAC forwarding table
@clear mac address-table
dynamic|dynamic entry type
notification|Clear MAC notification global counters
@clear mac address-table dynamic
address|address keyword
interface|interface keyword
vlan|VLAN keyword
${CR}
@clear mac address-table dynamic address
H.H.H|48 bit mac address
@clear mac address-table dynamic address H.H.H
${CR}
@clear mac address-table dynamic interface
${IF}
@clear mac address-table dynamic interface <if>
${CR}
@clear mac address-table dynamic vlan
<1-4094>|VLAN id
@clear mac address-table dynamic vlan <1-4094>
${CR}
@clear port-security
all|Clear all secure MAC addresses
configured|Clear configured secure MAC addresses
dynamic|Clear dynamic secure MAC addresses
sticky|Clear sticky secure MAC addresses
${['all','configured','dynamic','sticky'].map(k=>VSEM('clear port-security '+k)).join('')}@clear spanning-tree
counters|Clear spanning-tree counters
detected-protocols|Restart the protocol migration process
@clear spanning-tree counters
interface|Interface
${CR}
@clear spanning-tree detected-protocols
interface|Interface
${CR}
@clear spanning-tree detected-protocols interface
${IF}
@clear spanning-tree detected-protocols interface <if>
${CR}
@clear vtp
counters|Clear VTP counters
@clear vtp counters
${CR}
@reload
LINE|Reason for reload
at|Reload at a specific time/date
cancel|Cancel pending reload
in|Reload after a time interval
${CR}
@reload in
<1-34560>|Delay before reload (mmm)
hh:mm|Delay before reload (hh:mm)
@reload in <1-34560>
LINE|Reason for reload
${CR}
@reload in hh:mm
LINE|Reason for reload
${CR}
@reload at
hh:mm|Time to reload (hh:mm)
@reload at hh:mm
LINE|Reason for reload
${CR}
@reload cancel
${CR}
@erase
flash:|Filesystem to be erased
nvram:|Filesystem to be erased
startup-config|Erase contents of configuration memory
@erase nvram:
${CR}
@erase startup-config
${CR}
@write erase
${CR}
@write memory
${CR}
@delete
/force|Force delete
/recursive|Recursive delete
bootflash:|File to be deleted
flash:|File to be deleted
nvram:|File to be deleted
@delete flash:
${CR}
@delete bootflash:
${CR}
@delete /force
bootflash:|File to be deleted
flash:|File to be deleted
nvram:|File to be deleted
@delete /force flash:
${CR}
@copy tftp:
bootflash:|Copy to bootflash: file system
flash:|Copy to flash: file system
nvram:|Copy to nvram: file system
running-config|Update (merge with) current system configuration
startup-config|Copy to startup configuration
@copy tftp: flash:
${CR}
=copy tftp: bootflash:|copy tftp: flash:
@copy startup-config
flash:|Copy to flash: file system
ftp:|Copy to ftp: file system
running-config|Update (merge with) current system configuration
scp:|Copy to scp: file system
tftp:|Copy to tftp: file system
@copy startup-config running-config
${CR}
@configure replace
bootflash:|URL of config file that will replace running-config
flash:|URL of config file that will replace running-config
nvram:|URL of config file that will replace running-config
tftp:|URL of config file that will replace running-config
${['nvram:','flash:','bootflash:'].map(k=>`@configure replace ${k}
force|Forcibly replace without prompting for input
ignore-case|Ignore case when comparing configuration
list|List the command changes on each pass
nolock|Do not lock the configuration
revert|Parameters for reverting the configuration
time|Time to abort if rollback is not complete
${CR}
@configure replace ${k} force
${CR}
@configure replace ${k} list
force|Forcibly replace without prompting for input
${CR}
`).join('')}@undebug all
${CR}
@show
reload|Scheduled reload information
@show aaa local
user|Show local AAA user options
@show aaa local user
lockout|Show locked out AAA local users
@show aaa local user lockout
${CR}
@show reload
${CR}`,
if:`@no standby <0-4095>
authentication|Authentication
ip|Enable HSRP IPv4 and set the virtual IP address
preempt|Overthrow lower priority Active routers
priority|Priority level
timers|Hello and hold timers
track|Priority tracking
${CR}
`,
'ext-nacl':`@no <1-2147483647>
${CR}
`,
config:`@default
hostname|Set system's network name
interface|Select an interface to configure
ip|Global IP configuration subcommands
router|Enable a routing process
vlan|Vlan commands
=default interface|interface
@crypto key zeroize
ec|Remove EC keys
rsa|Remove RSA keys
@crypto key zeroize rsa
WORD|Label of the keypair to remove
${CR}
@crypto key zeroize rsa WORD
${CR}`};
for(const k in PONAST)window.IOSHELP[k]=(window.IOSHELP[k]||'')+'\n'+PONAST[k];
// številke vmesnikov (»interface vlan ?«)
window.IOSIF={'Auto-Template':'<1-999>|Auto-Template interface number',FastEthernet:'<0-9>|FastEthernet interface number',GigabitEthernet:'<0-9>|GigabitEthernet interface number',TenGigabitEthernet:'<0-9>|TenGigabitEthernet interface number',
  Loopback:'<0-2147483647>|Loopback interface number',Null:'<0-0>|Null interface number','Port-channel':'<1-128>|Port-channel interface number',Tunnel:'<0-2147483647>|Tunnel interface number',Vlan:'<1-4094>|Vlan interface number'};
for(const k in window.IOSIF)window.IOSIF[k]=[window.IOSIF[k].split('|')];
// besedilo → {pot: [[beseda, opis]]}, preusmeritve pod ključem '>'+pot
const rows=t=>t.split('\n').filter(l=>l.trim()).map(l=>{const i=l.indexOf('|'),w=i<0?l:l.slice(0,i),d=i<0?'':l.slice(i+1);return w===''?['|','Output modifiers']:[w,d]});
for(const k in window.IOSHELP){const T={};let cur='';
  window.IOSHELP[k].split('\n').forEach(l=>{if(!l.trim())return;if(l[0]==='@'){cur=l.slice(1).trim();T[cur]=T[cur]||[];return}
    if(l[0]==='='){const i=l.lastIndexOf('|');T['>'+l.slice(1,i)]=l.slice(i+1);return}
    const r=rows(l)[0],L=T[cur]=T[cur]||[];if(!L.some(x=>x[0]===r[0]))L.push(r)});
  window.IOSHELP[k]=T}
/* Dopolnitve: nadaljevanja, ki jih gornji seznami nimajo (»summary-address ?« je prej izpisal »Unrecognized command«). Vrstice po načinih (»## način,način«):
   »pot :: beseda|opis ; beseda|opis« (IF = vrste vmesnikov, CR = ukaz je lahko končan), »+ :: pot ; pot« = ukaz je tu končan, »pot => cilj« = iste možnosti kot pri cilju ($1 = izbrana beseda iz {…}), {a,b} = vsaka od besed.
   »?« pred potjo: seznam je samo za »?« in Tab, ker morda ni popoln – ukaza, ki ga tu ni, Ekstremno zaradi njega ne zavrne (T['?'+pot]). */
for(const k of ['service-group','network-group','profile','applet','ip-sla-tcp','ip-sla-jitter','cp','view','archive-log-cfg','mon-erspan-src','mon-erspan-src-dst','sg-radius','locsvr-da-radius','cmap'])window.IOSHELP[k]=window.IOSHELP[k]||{'':[]};
const DOP=`## router:ospf
+ :: area <0-4294967295> stub {no-ext-capability no-summary,no-summary no-ext-capability} ; area <0-4294967295> range A.B.C.D A.B.C.D cost <0-16777214> {advertise,not-advertise}
area <0-4294967295> range A.B.C.D A.B.C.D {advertise,not-advertise} cost :: <0-16777214>|Advertised metric for this range
area <0-4294967295> range A.B.C.D A.B.C.D {advertise,not-advertise} cost <0-16777214> :: CR
area <0-4294967295> nssa default-information-originate {no-redistribution,no-summary,metric <0-16777214>,metric-type <1-2>} => area <0-4294967295> nssa default-information-originate
?area <0-4294967295> virtual-link A.B.C.D authentication {message-digest,null} :: CR
?area <0-4294967295> virtual-link A.B.C.D authentication key-chain :: LINE|Name of the key-chain
?area <0-4294967295> virtual-link A.B.C.D authentication-key :: LINE|The OSPF password (key)
?area <0-4294967295> virtual-link A.B.C.D ttl-security :: hops|maximum number of IP hops allowed
?area <0-4294967295> capability :: default-exclusion|Configure default exclusion for this area
?nsf {cisco,ietf} helper :: CR
?distribute-list prefix WORD gateway :: WORD|Name of an IP prefix-list
?distribute-list {<1-199>,<1300-2699>,WORD,prefix WORD} out {connected,static,rip} :: CR
summary-address A.B.C.D A.B.C.D :: not-advertise|Do not advertise when translating OSPF type-7 LSA ; nssa-only|Limit summary to NSSA areas ; tag|Set tag ; CR
summary-address A.B.C.D A.B.C.D nssa-only :: tag|Set tag ; CR
summary-address A.B.C.D A.B.C.D tag :: <0-4294967295>|32-bit tag value
summary-address A.B.C.D A.B.C.D tag <0-4294967295> :: nssa-only|Limit summary to NSSA areas ; CR
summary-address :: A.B.C.D|IP summary address
summary-address A.B.C.D :: A.B.C.D|Summary mask
+ :: summary-address A.B.C.D A.B.C.D not-advertise ; shutdown ; ispf ; prefix-suppression ; bfd all-interfaces ; passive-interface default
area <0-4294967295> stub no-summary :: no-ext-capability|Do not send domain specific capabilities into stub area ; CR
area <0-4294967295> stub no-ext-capability :: no-summary|Do not send summary LSA into stub area ; CR
area <0-4294967295> nssa {no-redistribution,no-summary} => area <0-4294967295> nssa
?area <0-4294967295> nssa default-information-originate :: metric|OSPF default metric ; metric-type|OSPF metric type for default routes ; no-redistribution|No redistribution into this NSSA area ; no-summary|Do not send summary LSA into NSSA ; CR
?area <0-4294967295> nssa default-information-originate metric :: <0-16777214>|OSPF metric
?area <0-4294967295> nssa default-information-originate metric-type :: <1-2>|OSPF Link State type
?area <0-4294967295> nssa translate :: type7|Translate from Type 7 to Type 5
?area <0-4294967295> nssa translate type7 :: always|Always translate LSAs ; suppress-fa|Suppress forwarding address in translated LSAs
+ :: area <0-4294967295> authentication message-digest ; area <0-4294967295> nssa translate type7 {always,suppress-fa} ; area <0-4294967295> filter-list prefix WORD {in,out}
area <0-4294967295> range A.B.C.D A.B.C.D {advertise,not-advertise} :: cost|User specified metric for this range ; CR
area <0-4294967295> range A.B.C.D A.B.C.D cost :: <0-16777214>|Advertised metric for this range
area <0-4294967295> range A.B.C.D A.B.C.D cost <0-16777214> :: advertise|Advertise this range (default) ; not-advertise|DoNotAdvertise this range ; CR
area <0-4294967295> filter-list :: prefix|Filter prefixes between OSPF areas
area <0-4294967295> filter-list prefix :: WORD|Name of an IP prefix-list
area <0-4294967295> filter-list prefix WORD :: in|Filter networks sent to this area ; out|Filter networks sent from this area
?area <0-4294967295> virtual-link :: A.B.C.D|ID (IP addr) associated with virtual link neighbor
?area <0-4294967295> virtual-link A.B.C.D :: authentication|Enable authentication ; authentication-key|Set authentication key ; dead-interval|Dead router detection time ; hello-interval|Hello packet interval ; message-digest-key|Set message digest key ; retransmit-interval|LSA retransmit interval ; transmit-delay|LSA transmission delay ; ttl-security|Enable TTL security check ; CR
?area <0-4294967295> virtual-link A.B.C.D authentication :: key-chain|Use a key-chain for cryptographic authentication keys ; message-digest|Use message-digest authentication ; null|Use no authentication ; CR
?area <0-4294967295> virtual-link A.B.C.D message-digest-key :: <1-255>|Key ID
?area <0-4294967295> virtual-link A.B.C.D message-digest-key <1-255> :: md5|Use MD5 algorithm
?area <0-4294967295> virtual-link A.B.C.D message-digest-key <1-255> md5 :: LINE|The OSPF password (key)
?area <0-4294967295> virtual-link A.B.C.D {dead-interval,hello-interval,retransmit-interval,transmit-delay} :: <1-8192>|Seconds
?area <0-4294967295> sham-link :: A.B.C.D|IP address associated with sham-link source
?area <0-4294967295> sham-link A.B.C.D :: A.B.C.D|IP address associated with sham-link destination
?capability :: lls|Link-local Signaling (LLS) support ; opaque|Opaque LSA ; transit|Transit Area ; vrf-lite|Do not perform PE specific checks
+ :: capability {lls,opaque,transit,vrf-lite} ; compatible rfc1583 ; ignore lsa mospf
?compatible :: rfc1583|compatible with RFC 1583
ignore :: lsa|Do not complain upon receiving LSA of the specified type
ignore lsa :: mospf|MOSPF Type 6 LSA
default-information originate route-map :: WORD|Pointer to route-map entries
default-information originate route-map WORD => default-information originate
?default-information originate {metric <0-16777214>,metric-type <1-2>,metric <0-16777214> metric-type <1-2>,metric-type <1-2> metric <0-16777214>} {always,route-map WORD} :: CR
?default-information originate {metric <0-16777214>,metric-type <1-2>,metric <0-16777214> metric-type <1-2>,metric-type <1-2> metric <0-16777214>} route-map :: WORD|Pointer to route-map entries
default-metric :: <1-16777214>|Default metric
+ :: default-metric <1-16777214> ; log-adjacency-changes detail ; maximum-paths <1-32> ; router-id A.B.C.D ; network A.B.C.D A.B.C.D area {<0-4294967295>,A.B.C.D} ; auto-cost reference-bandwidth <1-4294967>
log-adjacency-changes :: detail|Log all state changes ; CR
discard-route :: external|Discard route for redistributed summarised routes ; internal|Discard route for summarised inter-area routes ; CR
?discard-route {external,internal} :: <1-255>|Administrative distance ; CR
?distance :: <1-255>|Administrative distance ; ospf|OSPF distance
?distance <1-255> :: A.B.C.D|IP Source address ; CR
?distance <1-255> A.B.C.D :: A.B.C.D|Wildcard bits
?distance <1-255> A.B.C.D A.B.C.D :: <1-99>|IP Standard access list number ; <1300-1999>|IP Standard expanded access list number ; WORD|Standard access-list name ; CR
distance ospf :: external|External type 5 and type 7 routes ; inter-area|Inter-area routes ; intra-area|Intra-area routes
distance ospf {external,inter-area,intra-area} :: <1-255>|Distance
distance ospf {external,inter-area,intra-area} <1-255> :: external|External type 5 and type 7 routes ; inter-area|Inter-area routes ; intra-area|Intra-area routes ; CR
distance ospf {external,inter-area,intra-area} <1-255> {external,inter-area,intra-area} => distance ospf external
?distribute-list :: <1-199>|IP access list number ; <1300-2699>|IP expanded access list number ; WORD|Access-list name ; gateway|Filtering incoming address updates based on gateway ; prefix|Filter prefixes in address updates ; route-map|Filter prefixes based on the route-map
?distribute-list {<1-199>,<1300-2699>,WORD} :: in|Filter incoming address updates ; out|Filter outgoing address updates
?distribute-list {prefix,gateway} :: WORD|Name of an IP prefix-list
?distribute-list prefix WORD :: gateway|Filtering incoming address updates based on gateway ; in|Filter incoming address updates ; out|Filter outgoing address updates
?distribute-list gateway WORD :: in|Filter incoming address updates
?distribute-list route-map :: WORD|Route-map name
?distribute-list route-map WORD :: in|Filter incoming address updates
?distribute-list route-map WORD in :: CR
?distribute-list {<1-199>,<1300-2699>,WORD,prefix WORD,gateway WORD} in :: IF ; CR
?distribute-list {<1-199>,<1300-2699>,WORD,prefix WORD} out :: bgp|Border Gateway Protocol (BGP) ; connected|Connected ; eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP) ; isis|ISO IS-IS ; ospf|Open Shortest Path First (OSPF) ; rip|Routing Information Protocol (RIP) ; static|Static routes ; CR
?domain-tag :: <1-4294967295>|OSPF domain tag - 32-bit value
?limit :: retransmissions|Limit the number of retransmissions
?limit retransmissions :: dc|Demand circuit retransmissions ; non-dc|Non-demand-circuit retransmissions
?limit retransmissions {dc,non-dc} :: <1-255>|Maximum number of retransmissions ; disable|Disable the limit
?max-lsa :: <1-4294967294>|Maximum number of non self-generated LSAs this process can receive
?max-lsa <1-4294967294> :: <1-100>|Threshold value (%) at which to generate a warning msg ; ignore-count|Maximum number of times adjacencies can be suppressed ; ignore-time|Time during which all adjacencies are suppressed ; reset-time|Time after which ignore-count is reset to zero ; warning-only|Only give a warning message when limit is exceeded ; CR
max-metric router-lsa external-lsa :: <1-16777215>|Overriding metric in external-LSAs ; include-stub|Set maximum metric for stub links in router-LSAs ; on-startup|Set maximum metric temporarily after reboot ; summary-lsa|Override summary-lsa metric with max-metric value ; CR
max-metric router-lsa external-lsa <1-16777215> => max-metric router-lsa
max-metric router-lsa {include-stub,summary-lsa} => max-metric router-lsa
?max-metric router-lsa on-startup <5-86400> {external-lsa,include-stub,summary-lsa} :: CR
max-metric router-lsa on-startup wait-for-bgp => max-metric router-lsa on-startup <5-86400>
?mpls :: ldp|routing protocol commands for MPLS LDP ; traffic-eng|routing protocol commands for MPLS Traffic Engineering
?neighbor :: A.B.C.D|Neighbor address
?neighbor A.B.C.D :: cost|OSPF cost for point-to-multipoint neighbor ; database-filter|Filter OSPF LSA during synchronization and flooding for point-to-multipoint neighbor ; poll-interval|OSPF dead-router polling interval ; priority|OSPF priority of non-broadcast neighbor ; CR
?neighbor A.B.C.D priority :: <0-255>|Priority
?neighbor A.B.C.D cost :: <1-65535>|metric
?neighbor A.B.C.D poll-interval :: <0-65535>|Seconds
nsf :: cisco|Cisco Non-stop forwarding ; ietf|IETF graceful restart ; CR
?nsf {cisco,ietf} :: helper|helper support ; CR
?queue-depth :: hello|OSPF Hello process queue depth ; update|OSPF Router process queue depth
?queue-depth {hello,update} :: <1-2147483647>|Maximum number of queued packets ; unlimited|Unlimited queue depth
redistribute eigrp <1-65535> nssa-only => redistribute eigrp <1-65535>
redistribute ospf :: <1-65535>|Process ID
redistribute ospf <1-65535> :: match|Redistribution of OSPF routes ; metric|Metric for redistributed routes ; metric-type|OSPF/IS-IS exterior metric type for redistributed routes ; nssa-only|Limit redistributed routes to NSSA areas ; route-map|Route map reference ; subnets|Consider subnets for redistribution into OSPF ; tag|Set tag for routes redistributed into OSPF ; vrf|VPN Routing/Forwarding Instance ; CR
redistribute ospf <1-65535> match :: external|Redistribute OSPF external routes ; internal|Redistribute OSPF internal routes ; nssa-external|Redistribute OSPF NSSA external routes
?redistribute ospf <1-65535> match {external,internal,nssa-external} :: 1|Redistribute external type 1 routes ; 2|Redistribute external type 2 routes ; external|Redistribute OSPF external routes ; internal|Redistribute OSPF internal routes ; nssa-external|Redistribute OSPF NSSA external routes ; metric|Metric for redistributed routes ; metric-type|OSPF/IS-IS exterior metric type for redistributed routes ; route-map|Route map reference ; subnets|Consider subnets for redistribution into OSPF ; tag|Set tag for routes redistributed into OSPF ; CR
redistribute ospf <1-65535> metric :: <0-16777214>|OSPF default metric
redistribute ospf <1-65535> metric-type :: 1|Set OSPF External Type 1 metrics ; 2|Set OSPF External Type 2 metrics
redistribute ospf <1-65535> route-map :: WORD|Pointer to route-map entries
redistribute ospf <1-65535> tag :: <0-4294967295>|32-bit tag value
redistribute ospf <1-65535> {nssa-only,subnets,metric <0-16777214>,metric-type 1,metric-type 2,route-map WORD,tag <0-4294967295>} => redistribute ospf <1-65535>
redistribute {rip,mobile,odr} => redistribute eigrp <1-65535>
?redistribute lisp => redistribute eigrp <1-65535>
?redistribute isis :: WORD|ISO routing area tag ; level-1|IS-IS level-1 routes only ; level-1-2|IS-IS level-1 and level-2 routes ; level-2|IS-IS level-2 routes only ; metric|Metric for redistributed routes ; metric-type|OSPF/IS-IS exterior metric type for redistributed routes ; route-map|Route map reference ; subnets|Consider subnets for redistribution into OSPF ; tag|Set tag for routes redistributed into OSPF ; CR
timers :: lsa|OSPF LSA timers ; pacing|OSPF pacing timers ; throttle|OSPF throttle timers
timers lsa :: arrival|OSPF LSA arrival timers
timers lsa arrival :: <0-600000>|The minimum interval in milliseconds between accepting the same LSA
timers pacing :: flood|OSPF flood pacing timer ; lsa-group|OSPF LSA group pacing timer ; retransmission|OSPF retransmission pacing timer
timers pacing flood :: <5-100>|The minimum interval in msec to pace limit flooding on interface
timers pacing lsa-group :: <10-1800>|Interval in sec between group of LSA being refreshed or maxaged
timers pacing retransmission :: <5-200>|The minimum interval in msec between neighbor retransmissions
timers throttle :: lsa|OSPF LSA throttle timers ; spf|OSPF SPF throttle timers
?timers throttle lsa :: <0-600000>|Delay to generate first occurrence of LSA in milliseconds ; all|All LSA types
timers throttle lsa <0-600000> :: <1-600000>|Minimum delay between originating the same LSA in milliseconds
timers throttle lsa <0-600000> <1-600000> :: <1-600000>|Maximum delay between originating the same LSA in milliseconds
timers throttle spf :: <1-600000>|Delay between receiving a change to SPF calculation in milliseconds
timers throttle spf <1-600000> :: <1-600000>|Delay between first and second SPF calculation in milliseconds
timers throttle spf <1-600000> <1-600000> :: <1-600000>|Maximum wait time in milliseconds for SPF calculations
+ :: timers lsa arrival <0-600000> ; timers pacing flood <5-100> ; timers pacing lsa-group <10-1800> ; timers pacing retransmission <5-200> ; timers throttle lsa <0-600000> <1-600000> <1-600000> ; timers throttle spf <1-600000> <1-600000> <1-600000> ; traffic-share min across-interfaces
traffic-share :: min|All traffic shared among min metric paths
traffic-share min :: across-interfaces|Use different interfaces for equal-cost paths
ttl-security :: all-interfaces|Enable TTL security check on all interfaces
ttl-security all-interfaces :: hops|maximum number of IP hops allowed ; CR
ttl-security all-interfaces hops :: <1-254>|maximum number of hops allowed
+ :: ttl-security all-interfaces hops <1-254>
## router:eigrp,router-af-topology
?neighbor {A.B.C.D,X:X:X:X::X} <if> :: CR
?summary-metric {A.B.C.D A.B.C.D,A.B.C.D/nn} distance :: <1-255>|Administrative distance
?distribute-list prefix WORD gateway :: WORD|Name of an IP prefix-list
?timers graceful-restart :: purge-time|EIGRP graceful-restart purge-time timer
?timers graceful-restart purge-time :: <20-300>|Graceful-restart purge time in seconds
+ :: auto-summary ; shutdown ; eigrp event-logging ; eigrp log-neighbor-changes ; eigrp stub receive-only ; exit-af-topology ; maximum-paths <1-32> ; variance <1-128> ; eigrp router-id A.B.C.D ; default-metric <1-4294967295> <0-4294967295> <0-255> <1-255> <1-65535>
?bfd :: all-interfaces|Enable BFD on all interfaces ; interface|Enable BFD on specific interface
?bfd interface :: IF
+ :: bfd all-interfaces ; passive-interface default
default-information :: in|Accept input default routing information ; out|Accept output default routing information
?default-information {in,out} :: <1-199>|IP access list number ; WORD|IP access-list name ; CR
?distance :: <1-255>|Administrative distance ; eigrp|IP-EIGRP distance
?distance <1-255> :: A.B.C.D|IP Source address ; CR
?distance <1-255> A.B.C.D :: A.B.C.D|Wildcard bits
distance eigrp :: <1-255>|Distance for internal routes
distance eigrp <1-255> :: <1-255>|Distance for external routes
+ :: distance eigrp <1-255> <1-255>
?distribute-list :: <1-199>|IP access list number ; <1300-2699>|IP expanded access list number ; WORD|Access-list name ; gateway|Filtering incoming address updates based on gateway ; prefix|Filter prefixes in address updates ; route-map|Filter prefixes based on the route-map
?distribute-list {<1-199>,<1300-2699>,WORD} :: in|Filter incoming address updates ; out|Filter outgoing address updates
?distribute-list {prefix,gateway} :: WORD|Name of an IP prefix-list
?distribute-list prefix WORD :: gateway|Filtering incoming address updates based on gateway ; in|Filter incoming address updates ; out|Filter outgoing address updates
?distribute-list gateway WORD :: in|Filter incoming address updates
?distribute-list route-map :: WORD|Route-map name
?distribute-list route-map WORD :: in|Filter incoming address updates ; out|Filter outgoing address updates
?distribute-list {<1-199>,<1300-2699>,WORD,prefix WORD,gateway WORD,route-map WORD} {in,out} :: IF ; CR
?eigrp default-route-tag :: <1-4294967295>|Route tag value ; A.B.C.D|Route tag in dotted decimal format
eigrp event-log-size :: <0-4294967295>|Number of IP-EIGRP event log entries
eigrp log-neighbor-warnings :: <1-65535>|Seconds between repeated warnings ; CR
eigrp stub leak-map :: WORD|Route-map name
+ :: eigrp event-log-size <0-4294967295> ; eigrp log-neighbor-warnings <1-65535>
?metric :: maximum-hops|Advertise IP-EIGRP routes greater than <hops> as unreachable ; weights|Modify EIGRP metric coefficients
metric maximum-hops :: <1-255>|Hop count
metric weights :: <0-8>|Type Of Service (Only TOS 0 supported)
metric weights <0-8> :: <0-255>|K1
metric weights <0-8> <0-255> :: <0-255>|K2
metric weights <0-8> <0-255> <0-255> :: <0-255>|K3
metric weights <0-8> <0-255> <0-255> <0-255> :: <0-255>|K4
metric weights <0-8> <0-255> <0-255> <0-255> <0-255> :: <0-255>|K5
?metric weights <0-8> <0-255> <0-255> <0-255> <0-255> <0-255> :: CR
+ :: metric maximum-hops <1-255>
neighbor :: A.B.C.D|Neighbor address ; X:X:X:X::X|Neighbor IPv6 address
?neighbor {A.B.C.D,X:X:X:X::X} :: IF
offset-list :: <0-99>|Access list of networks to apply offset (0 selects all networks) ; <1300-1999>|Access list of networks to apply offset (expanded range) ; WORD|Access-list name
offset-list {<0-99>,<1300-1999>,WORD} :: in|Perform offset on incoming updates ; out|Perform offset on outgoing updates
offset-list {<0-99>,<1300-1999>,WORD} {in,out} :: <0-2147483647>|Offset
?offset-list {<0-99>,<1300-1999>,WORD} {in,out} <0-2147483647> :: IF ; CR
redistribute {bgp <1-4294967295>,connected,eigrp <1-65535>,rip,static} route-map :: WORD|Pointer to route-map entries
redistribute {bgp <1-4294967295>,eigrp <1-65535>,rip,connected,static} route-map WORD :: metric|Metric for redistributed routes ; CR
redistribute {bgp <1-4294967295>,eigrp <1-65535>,rip,connected,static} route-map WORD metric => redistribute ospf <1-65535> metric
?redistribute {isis,lisp,mobile,odr} :: metric|Metric for redistributed routes ; route-map|Route map reference ; CR
?redistribute {isis,lisp,mobile,odr} route-map :: WORD|Pointer to route-map entries
redistribute {isis,lisp,mobile,odr} metric => redistribute ospf <1-65535> metric
?summary-metric :: A.B.C.D|IP address ; A.B.C.D/nn|IP prefix
?summary-metric A.B.C.D :: A.B.C.D|IP network mask
?summary-metric {A.B.C.D A.B.C.D,A.B.C.D/nn} :: <1-4294967295>|Bandwidth metric in Kbits per second ; distance|administrative distance
?timers :: active-time|EIGRP time limit for active state ; graceful-restart|EIGRP graceful-restart timers ; nsf|EIGRP NSF timers
timers active-time :: <1-65535>|EIGRP active-state time limit in minutes ; disabled|disable EIGRP time limit for active state ; CR
+ :: timers active-time {<1-65535>,disabled} ; traffic-share balanced ; traffic-share min across-interfaces
traffic-share :: balanced|Share inversely proportional to metric ; min|All traffic shared among min metric paths
traffic-share min :: across-interfaces|Use different interfaces for equal-cost paths
## router:eigrp
address-family :: ipv4|Address Family IPv4 ; ipv6|Address Family IPv6
?address-family {ipv4,ipv6} :: unicast|Address Family Unicast ; vrf|Specify a specific virtual routing/forwarding instance
?address-family {ipv4,ipv6} {vrf,unicast vrf} :: WORD|Virtual Routing/Forwarding instance name
?address-family {ipv4,ipv6} unicast :: vrf|Specify a specific virtual routing/forwarding instance
?address-family {ipv4,ipv6} {vrf,unicast vrf} WORD :: autonomous-system|Specify Address-Family Autonomous System Number ; CR
?address-family {ipv4,ipv6} {vrf,unicast vrf} WORD autonomous-system :: <1-65535>|Autonomous System
## router:eigrpn
+ :: shutdown ; address-family ipv4 autonomous-system <1-65535>
?address-family ipv6 :: autonomous-system|Specify Address-Family Autonomous System Number ; unicast|Address Family Unicast ; vrf|Specify a specific virtual routing/forwarding instance
?address-family {ipv6,ipv6 unicast,ipv4 multicast} autonomous-system :: <1-65535>|Autonomous System
?address-family {ipv6 unicast,ipv4 multicast} :: autonomous-system|Specify Address-Family Autonomous System Number ; vrf|Specify a specific virtual routing/forwarding instance
?address-family {ipv4,ipv4 unicast,ipv4 multicast,ipv6,ipv6 unicast} vrf :: WORD|Virtual Routing/Forwarding instance name
?address-family {ipv4,ipv4 unicast,ipv4 multicast,ipv6,ipv6 unicast} vrf WORD :: autonomous-system|Specify Address-Family Autonomous System Number
?address-family {ipv4,ipv4 unicast,ipv4 multicast,ipv6,ipv6 unicast} vrf WORD autonomous-system :: <1-65535>|Autonomous System
?service-family :: ipv4|Address Family IPv4 ; ipv6|Address Family IPv6
?service-family {ipv4,ipv6} :: autonomous-system|Specify Service-Family Autonomous System Number ; vrf|Specify a specific virtual routing/forwarding instance
?service-family {ipv4,ipv6} autonomous-system :: <1-65535>|Autonomous System
## router-af:eigrpn
?neighbor {A.B.C.D,X:X:X:X::X} <if> :: CR
?maximum-prefix <1-4294967295> {dampened,warning-only} :: CR
?timers graceful-restart :: purge-time|EIGRP graceful-restart purge-time timer
?timers graceful-restart purge-time :: <20-300>|Graceful-restart purge time in seconds
+ :: af-interface default ; exit-address-family ; shutdown ; topology base ; eigrp log-neighbor-changes ; eigrp stub receive-only ; eigrp router-id A.B.C.D ; eigrp log-neighbor-warnings <1-65535>
?eigrp default-route-tag :: <1-4294967295>|Route tag value ; A.B.C.D|Route tag in dotted decimal format
eigrp log-neighbor-warnings :: <1-65535>|Seconds between repeated warnings ; CR
eigrp stub leak-map :: WORD|Route-map name
?maximum-prefix :: <1-4294967295>|Maximum number of prefixes acceptable from all neighbors
?maximum-prefix <1-4294967295> :: <1-100>|Threshold value (%) at which to generate a warning msg ; dampened|Exponentially increase restart-time interval ; reset-time|Duration after which restart history is cleared ; restart|Duration for which a prefix source is ignored ; restart-count|Number of times sessions are auto-restarted ; warning-only|Only give warning message when limit is exceeded ; CR
?metric :: rib-scale|Modify EIGRP RIB scaling factor ; weights|Modify EIGRP metric coefficients
metric rib-scale :: <1-255>|Rib scale value
?metric weights :: <0-8>|Type Of Service (Only TOS 0 supported)
?metric weights <0-8> :: <0-255>|K1
+ :: metric rib-scale <1-255>
neighbor :: A.B.C.D|Neighbor address ; X:X:X:X::X|Neighbor IPv6 address
?neighbor {A.B.C.D,X:X:X:X::X} :: IF
?remote-neighbors :: source|Specify the source interface
?remote-neighbors source :: IF
?timers :: graceful-restart|EIGRP graceful-restart timers ; nsf|EIGRP NSF timers
?topology WORD :: tid|Topology ID
?topology WORD tid :: <1-65535>|Topology ID
## router-af-interface
+ :: authentication mode md5 ; bfd ; exit-af-interface ; passive-interface ; shutdown ; split-horizon ; bandwidth-percent <1-999999> ; authentication key-chain WORD ; dampening-change <1-100> ; dampening-interval <1-65535>
next-hop-self :: no-ecmp-mode|Disable the optimization that checks only the first path ; CR
+ :: next-hop-self no-ecmp-mode
dampening-change :: <1-100>|Percent interface metric must change to cause update ; CR
dampening-interval :: <1-65535>|Time interval in seconds to check interface metrics ; CR
?summary-address A.B.C.D/nn :: leak-map|Allow dynamic prefixes based on the leak-map ; CR
summary-address {A.B.C.D A.B.C.D,A.B.C.D/nn} leak-map :: WORD|Route-map name
+ :: summary-address {A.B.C.D A.B.C.D,A.B.C.D/nn} leak-map WORD
## router:bgp,router-af:bgp
+ :: bgp bestpath as-path {ignore,multipath-relax} ; bgp bestpath med {confed,missing-as-worst} ; bgp bestpath {cost-community,igp-metric} ignore ; neighbor A.B.C.D prefix-list WORD {in,out} ; neighbor A.B.C.D maximum-prefix <1-2147483647> warning-only ; neighbor A.B.C.D {next-hop-unchanged allpaths,remove-private-as all,as-override split-horizon,shutdown graceful}
?bgp bestpath {cost-community,igp-metric} :: ignore|Ignore it when choosing the best path
?{distribute-list <1-199>,distribute-list <1300-2699>,distribute-list WORD,distribute-list prefix WORD,distribute-list gateway WORD,neighbor A.B.C.D distribute-list <1-199>,neighbor A.B.C.D distribute-list <1300-2699>,neighbor A.B.C.D distribute-list WORD} {in,out} :: CR
?neighbor A.B.C.D local-as <1-4294967295> no-prepend :: replace-as|Replace real AS with local AS in the EBGP updates ; CR
?redistribute ospf <1-65535> match {external,internal,nssa-external} {1,2} :: external|Redistribute OSPF external routes ; internal|Redistribute OSPF internal routes ; metric|Metric for redistributed routes ; nssa-external|Redistribute OSPF NSSA external routes ; route-map|Route map reference ; CR
+ :: auto-summary ; synchronization ; exit-address-family ; bgp always-compare-med ; bgp deterministic-med ; bgp log-neighbor-changes ; default-information originate ; default-metric <1-4294967295> ; bgp router-id A.B.C.D ; bgp router-id vrf auto-assign
aggregate-address :: A.B.C.D|Aggregate address
aggregate-address A.B.C.D :: A.B.C.D|Aggregate mask
aggregate-address A.B.C.D A.B.C.D :: advertise-map|Set condition to advertise attribute ; as-set|Generate AS set path information ; attribute-map|Set attributes of aggregate ; route-map|Set parameters of aggregate ; summary-only|Filter more specific routes from updates ; suppress-map|Conditionally filter more specific routes from updates ; CR
aggregate-address A.B.C.D A.B.C.D {as-set,summary-only} => aggregate-address A.B.C.D A.B.C.D
aggregate-address A.B.C.D A.B.C.D {advertise-map,attribute-map,route-map,suppress-map} :: WORD|Route map to control attribute advertisement
aggregate-address A.B.C.D A.B.C.D {advertise-map WORD,attribute-map WORD,route-map WORD,suppress-map WORD} => aggregate-address A.B.C.D A.B.C.D
?bgp bestpath :: as-path|Configures a BGP routing process to consider the AS path ; compare-routerid|Compare router-id for identical EBGP paths ; cost-community|cost community ; igp-metric|igp metric ; med|MED attribute
?bgp bestpath as-path :: ignore|Ignore as-path length in selecting a route ; multipath-relax|Relax AS_PATH requirement for multipath
?bgp bestpath med :: confed|Compare MED among confederation paths ; missing-as-worst|Treat missing MED as the least preferred one
?bgp bestpath compare-routerid :: CR
bgp cluster-id :: <1-4294967295>|Route-Reflector Cluster-id as 32 bit quantity ; A.B.C.D|Route-Reflector Cluster-id in IP address format
bgp confederation :: identifier|AS number ; peers|Peer ASs in BGP confederation
bgp confederation identifier :: <1-4294967295>|Autonomous system number ; <1.0-XX.YY>|Autonomous system number
?bgp confederation peers :: <1-4294967295>|Autonomous system number ; <1.0-XX.YY>|Autonomous system number
?bgp dampening :: <1-45>|Half-life time for the penalty ; route-map|Route-map to specify criteria for dampening ; CR
bgp default :: ipv4-unicast|Activate ipv4-unicast for a peer by default ; local-preference|local preference (higher=more preferred) ; route-target|Control behavior based on Route-Target attributes
bgp default local-preference :: <0-4294967295>|Configure default local preference value
bgp default route-target :: filter|Control automatic VPN Route-Target filtering
+ :: bgp default ipv4-unicast ; bgp default local-preference <0-4294967295> ; bgp default route-target filter ; bgp cluster-id {<1-4294967295>,A.B.C.D} ; bgp confederation identifier {<1-4294967295>,<1.0-XX.YY>}
?bgp graceful-restart :: extended|Enable Graceful-Restart Extension ; restart-time|Set the max time needed to restart and come back up ; stalepath-time|Set the max time to hold onto restarting peer's stale paths ; CR
?bgp graceful-restart {restart-time,stalepath-time} :: <1-3600>|Delay value (seconds)
?bgp listen :: limit|maximum number of BGP Dynamic Subnet Range Neighbors ; range|Configure BGP dynamic neighbors listen range
?bgp listen limit :: <1-5000>|maximum number
?bgp listen range :: A.B.C.D/nn|IPv4 network range
?bgp listen range A.B.C.D/nn :: peer-group|member of the peer-group
?bgp listen range A.B.C.D/nn peer-group :: WORD|peer-group name
bgp router-id interface :: IF
bgp router-id vrf :: auto-assign|Automatically assign per VRF bgp id
default-information :: originate|Distribute a default route
default-metric :: <1-4294967295>|Default metric
?distance :: <1-255>|Administrative distance ; bgp|BGP distance ; mbgp|MBGP distance
?distance <1-255> :: A.B.C.D|IP Source address
distance bgp :: <1-255>|Distance for routes external to the AS
distance bgp <1-255> :: <1-255>|Distance for routes internal to the AS
distance bgp <1-255> <1-255> :: <1-255>|Distance for local routes
+ :: distance bgp <1-255> <1-255> <1-255>
?distribute-list :: <1-199>|IP access list number ; <1300-2699>|IP expanded access list number ; WORD|Access-list name ; gateway|Filtering incoming address updates based on gateway ; prefix|Filter prefixes in address updates
?distribute-list {<1-199>,<1300-2699>,WORD} :: in|Filter incoming address updates ; out|Filter outgoing address updates
?distribute-list {prefix,gateway} :: WORD|Name of an IP prefix-list
?distribute-list {prefix WORD,gateway WORD} :: in|Filter incoming address updates ; out|Filter outgoing address updates
maximum-paths :: <1-32>|Number of paths ; eibgp|Both eBGP and iBGP paths as multipath ; ibgp|iBGP-multipath
maximum-paths {eibgp,ibgp} :: <1-32>|Number of paths
?maximum-paths {<1-32>,eibgp <1-32>,ibgp <1-32>} :: CR
+ :: neighbor A.B.C.D {activate,disable-connected-check,advertisement-interval <0-600>,weight <0-65535>,version <4-4>,route-reflector-client,peer-group WORD,ebgp-multihop <1-255>,remote-as <1-4294967295>,remote-as <1.0-XX.YY>,prefix-list WORD in,prefix-list WORD out,route-map WORD in,route-map WORD out,soft-reconfiguration inbound,filter-list <1-500> in,filter-list <1-500> out} ; neighbor A.B.C.D fall-over bfd {check-control-plane-failure,multi-hop,single-hop,strict-mode} ; neighbor A.B.C.D fall-over route-map WORD
neighbor A.B.C.D advertisement-interval :: <0-600>|time in seconds
neighbor A.B.C.D allowas-in :: <1-10>|Number of occurances of AS number ; origin|Only accept my AS in the as-path if the route originated in my AS ; CR
+ :: neighbor A.B.C.D allowas-in {<1-10>,origin}
neighbor A.B.C.D fall-over route-map :: WORD|Name of route-map
?neighbor A.B.C.D local-as :: <1-4294967295>|AS number used as local AS ; <1.0-XX.YY>|AS number used as local AS ; CR
?neighbor A.B.C.D local-as <1-4294967295> :: no-prepend|Do not prepend local-as to updates from ebgp peers ; CR
neighbor A.B.C.D next-hop-self :: all|Enable next-hop-self for both eBGP and iBGP received paths ; CR
+ :: neighbor A.B.C.D next-hop-self all
neighbor A.B.C.D peer-group :: WORD|peer-group name ; CR
neighbor A.B.C.D password <0-7> :: LINE|The password
?neighbor A.B.C.D send-community :: both|Send Standard and Extended Community attributes ; extended|Send Extended Community attribute ; standard|Send Standard Community attribute ; CR
?neighbor A.B.C.D shutdown :: graceful|Gracefully shut down this neighbor ; CR
+ :: neighbor A.B.C.D send-community {both,extended,standard}
neighbor A.B.C.D soft-reconfiguration :: inbound|Allow inbound soft reconfiguration for this neighbor
neighbor A.B.C.D timers :: <0-65535>|Keepalive interval ; connect|BGP connect timer
neighbor A.B.C.D timers <0-65535> :: <0-65535>|Holdtime
neighbor A.B.C.D timers <0-65535> <0-65535> :: <0-65535>|Minimum hold time from neighbor ; CR
neighbor A.B.C.D timers connect :: <1-65535>|Connect timer
+ :: neighbor A.B.C.D timers {<0-65535> <0-65535> <0-65535>,connect <1-65535>}
neighbor A.B.C.D version :: <4-4>|Neighbor's BGP version
neighbor A.B.C.D weight :: <0-65535>|default weight
?neighbor A.B.C.D prefix-list :: WORD|Name of a prefix list
?neighbor A.B.C.D prefix-list WORD :: in|Filter incoming updates ; out|Filter outgoing updates
?neighbor A.B.C.D route-map :: WORD|Name of route map
?neighbor A.B.C.D route-map WORD :: in|Apply map to incoming routes ; out|Apply map to outbound routes
neighbor {WORD,X:X:X:X::X} => neighbor A.B.C.D
neighbor A.B.C.D :: advertise-map|specify route-map for conditional advertisement ; as-override|Override matching AS-number while sending update ; capability|Advertise capability to the peer ; default-originate|Originate default route to this neighbor ; distribute-list|Filter updates to/from this neighbor ; filter-list|Establish BGP filters ; inherit|Inherit a template ; maximum-prefix|Maximum number of prefixes accepted from this peer ; next-hop-unchanged|Propagate next hop unchanged for iBGP paths to this neighbor ; remove-private-as|Remove private AS number from outbound updates ; route-reflector-client|Configure a neighbor as Route Reflector client ; route-server-client|Configure a neighbor as Route Server client ; soo|Site-of-Origin extended community ; transport|Transport options ; unsuppress-map|Route-map to selectively unsuppress suppressed routes
neighbor A.B.C.D default-originate :: route-map|Route-map to specify criteria to originate default ; CR
neighbor A.B.C.D default-originate route-map :: WORD|route-map name
neighbor A.B.C.D filter-list :: <1-500>|AS path access list
neighbor A.B.C.D filter-list <1-500> :: in|Filter incoming routes ; out|Filter outgoing routes
?neighbor A.B.C.D distribute-list :: <1-199>|IP access list number ; <1300-2699>|IP access list number (expanded range) ; WORD|IP Access-list name
?neighbor A.B.C.D distribute-list {<1-199>,<1300-2699>,WORD} :: in|Filter incoming updates ; out|Filter outgoing updates
?neighbor A.B.C.D maximum-prefix :: <1-2147483647>|maximum no. of prefix limit
?neighbor A.B.C.D maximum-prefix <1-2147483647> :: <1-100>|Threshold value (%) at which to generate a warning msg ; restart|Restart bgp connection after limit is exceeded ; warning-only|Only give warning message when limit is exceeded ; CR
?neighbor A.B.C.D remove-private-as :: all|Remove all private AS numbers ; CR
?neighbor A.B.C.D next-hop-unchanged :: allpaths|Propagate next hop unchanged for all paths (iBGP and eBGP) to this neighbor ; CR
?neighbor A.B.C.D as-override :: split-horizon|Maintain Split Horizon while sending update ; CR
?neighbor A.B.C.D transport :: connection-mode|Specify passive or active connection ; path-mtu-discovery|Use transport path MTU discovery
?neighbor A.B.C.D unsuppress-map :: WORD|Name of route map
+ :: neighbor A.B.C.D route-server-client ; neighbor A.B.C.D default-originate route-map WORD
network A.B.C.D route-map :: WORD|Name of the route map
network A.B.C.D mask A.B.C.D route-map :: WORD|Name of the route map
+ :: network A.B.C.D backdoor ; network A.B.C.D mask A.B.C.D backdoor
redistribute :: connected|Connected ; eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP) ; isis|ISO IS-IS ; iso-igrp|IGRP for OSI networks ; lisp|Locator ID Separation Protocol (LISP) ; mobile|Mobile routes ; odr|On Demand stub Routes ; ospf|Open Shortest Path First (OSPF) ; ospfv3|OSPFv3 ; rip|Routing Information Protocol (RIP) ; static|Static routes
redistribute eigrp :: <1-65535>|Autonomous system number
redistribute ospf :: <1-65535>|Process ID
redistribute {connected,eigrp <1-65535>,mobile,odr,rip} :: metric|Metric for redistributed routes ; route-map|Route map reference ; CR
?redistribute {static,isis,lisp} :: metric|Metric for redistributed routes ; route-map|Route map reference ; CR
redistribute ospf <1-65535> :: match|Redistribution of OSPF routes ; metric|Metric for redistributed routes ; route-map|Route map reference ; vrf|VPN Routing/Forwarding Instance ; CR
redistribute ospf <1-65535> match :: external|Redistribute OSPF external routes ; internal|Redistribute OSPF internal routes ; nssa-external|Redistribute OSPF NSSA external routes
?redistribute ospf <1-65535> match {external,internal,nssa-external} :: 1|Redistribute external type 1 routes ; 2|Redistribute external type 2 routes ; external|Redistribute OSPF external routes ; internal|Redistribute OSPF internal routes ; nssa-external|Redistribute OSPF NSSA external routes ; metric|Metric for redistributed routes ; route-map|Route map reference ; CR
redistribute {connected,eigrp <1-65535>,mobile,odr,rip,ospf <1-65535>,static,isis,lisp} metric :: <0-4294967295>|Default metric
redistribute {connected,eigrp <1-65535>,mobile,odr,rip,ospf <1-65535>,static,isis,lisp} route-map :: WORD|Pointer to route-map entries
?redistribute {connected,eigrp <1-65535>,mobile,odr,rip,ospf <1-65535>,static,isis,lisp} metric <0-4294967295> :: route-map|Route map reference ; CR
?redistribute {connected,eigrp <1-65535>,mobile,odr,rip,ospf <1-65535>,static,isis,lisp} route-map WORD :: metric|Metric for redistributed routes ; CR
table-map :: WORD|route-map name
?table-map WORD :: filter|Selective route download ; CR
## router:bgp
neighbor {A.B.C.D,X:X:X:X::X,WORD} maximum-prefix <1-2147483647> <1-100> :: restart|Restart bgp connection after limit is exceeded ; warning-only|Only give warning message when limit is exceeded ; CR
neighbor {A.B.C.D,X:X:X:X::X,WORD} maximum-prefix <1-2147483647> restart :: <1-65535>|Restart interval in minutes
neighbor {A.B.C.D,X:X:X:X::X,WORD} maximum-prefix <1-2147483647> <1-100> restart :: <1-65535>|Restart interval in minutes
address-family ipv4 {multicast,unicast} :: CR
address-family ipv4 vrf :: WORD|Specify VRF name
+ :: address-family ipv4 vrf WORD
?address-family ipv6 :: multicast|Address Family modifier ; unicast|Address Family modifier ; vrf|Specify parameters for a VPN Routing/Forwarding instance ; CR
?address-family ipv6 {multicast,unicast} :: CR
?address-family l2vpn :: evpn|Address Family modifier ; vpls|Address Family modifier
?address-family vpnv4 :: multicast|Address Family modifier ; unicast|Address Family modifier ; CR
?address-family {l2vpn evpn,l2vpn vpls,vpnv4 unicast,vpnv4 multicast} :: CR
?scope :: global|Global scope ; vrf|VRF scope
template :: peer-policy|Template configuration for policy parameters ; peer-session|Template configuration for session parameters
template {peer-policy,peer-session} :: WORD|Template name
+ :: template {peer-policy,peer-session} WORD
timers :: bgp|BGP timers
timers bgp :: <0-65535>|Keepalive interval
timers bgp <0-65535> :: <0-65535>|Holdtime
timers bgp <0-65535> <0-65535> :: <0-65535>|Minimum hold time from neighbor ; CR
+ :: timers bgp <0-65535> <0-65535> <0-65535>
## rtr
?area <0-4294967295> {stub no-summary,nssa no-summary,nssa no-redistribution,nssa default-information-originate,range X:X:X:X::X/<0-128> advertise,range X:X:X:X::X/<0-128> not-advertise} :: CR
?redistribute {connected,static,bgp <1-65535>,eigrp <1-65535>,ospf <1-65535>} metric :: <0-16777214>|OSPF default metric
?redistribute {connected,static,bgp <1-65535>,eigrp <1-65535>,ospf <1-65535>} metric-type :: 1|Set OSPF External Type 1 metrics ; 2|Set OSPF External Type 2 metrics
?redistribute {connected,static,bgp <1-65535>,eigrp <1-65535>,ospf <1-65535>} route-map :: WORD|Pointer to route-map entries
?redistribute {connected,static,bgp <1-65535>,eigrp <1-65535>,ospf <1-65535>} tag :: <0-4294967295>|32-bit tag value
?redistribute {bgp,eigrp,ospf} <1-65535> :: include-connected|Include connected ; metric|Metric for redistributed routes ; metric-type|OSPF/IS-IS exterior metric type for redistributed routes ; route-map|Route map reference ; tag|Set tag for routes redistributed into OSPF ; CR
?distribute-list prefix-list WORD {in,out} :: IF ; CR
?summary-prefix X:X:X:X::X/<0-128> not-advertise :: CR
?summary-prefix X:X:X:X::X/<0-128> tag :: <0-4294967295>|32-bit tag value
+ :: shutdown ; bfd all-interfaces ; log-adjacency-changes detail ; passive-interface default ; router-id A.B.C.D ; auto-cost reference-bandwidth <1-4294967> ; default-metric <1-16777214> ; maximum-paths <1-64>
bfd :: all-interfaces|Enable BFD on all interfaces
auto-cost :: reference-bandwidth|Use reference bandwidth method to assign OSPF cost
auto-cost reference-bandwidth :: <1-4294967>|The reference bandwidth in terms of Mbits per second
log-adjacency-changes :: detail|Log all state changes ; CR
default-metric :: <1-16777214>|Default metric
maximum-paths :: <1-64>|Number of paths
area :: <0-4294967295>|OSPF area ID as a decimal value ; A.B.C.D|OSPF area ID in IP address format
area A.B.C.D => area <0-4294967295>
?area <0-4294967295> :: authentication|Enable authentication ; default-cost|Set the summary default-metric for this area ; encryption|Enable encryption ; nssa|Specify a NSSA area ; range|Summarize routes matching address/mask (border routers only) ; stub|Specify a stub area ; virtual-link|Define a virtual link and its parameters
?area <0-4294967295> stub :: no-summary|Do not send inter-area prefix LSAs into stub area ; CR
?area <0-4294967295> range :: X:X:X:X::X/<0-128>|IPv6 prefix
?area <0-4294967295> range X:X:X:X::X/<0-128> :: advertise|Advertise this range (default) ; cost|User specified metric for this range ; not-advertise|DoNotAdvertise this range ; CR
?area <0-4294967295> nssa :: default-information-originate|Originate Type 7 default into NSSA area ; no-redistribution|No redistribution into this NSSA area ; no-summary|Do not send summary LSA into NSSA ; CR
?area <0-4294967295> default-cost :: <0-16777215>|Stub's advertised external route metric
default-information :: originate|Distribute a default route
default-information originate :: always|Always advertise default route ; metric|OSPF default metric ; metric-type|OSPF metric type for default routes ; route-map|Route-map reference ; CR
default-information originate metric :: <0-16777214>|OSPF metric
default-information originate metric-type :: 1|Set OSPF External Type 1 metrics ; 2|Set OSPF External Type 2 metrics
default-information originate route-map :: WORD|Pointer to route-map entries
default-information originate {always,metric <0-16777214>,metric-type 1,metric-type 2,route-map WORD} => default-information originate
?distance :: <1-254>|Administrative distance ; ospf|OSPFv3 distance
?distribute-list :: prefix-list|Filter connections based on an IPv6 prefix-list
?distribute-list prefix-list :: WORD|IPv6 prefix-list name
?distribute-list prefix-list WORD :: in|Filter incoming routing updates ; out|Filter outgoing routing updates
?redistribute :: bgp|Border Gateway Protocol (BGP) ; connected|Connected ; eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP) ; isis|ISO IS-IS ; ospf|Open Shortest Path First (OSPF) ; rip|IPv6 Routing Information Protocol (RIPv6) ; static|Static Routes
?redistribute {connected,static} :: metric|Metric for redistributed routes ; metric-type|OSPF/IS-IS exterior metric type for redistributed routes ; route-map|Route map reference ; tag|Set tag for routes redistributed into OSPF ; CR
?redistribute {bgp,eigrp,ospf} :: <1-65535>|Process ID or autonomous system number
summary-prefix :: X:X:X:X::X/<0-128>|IPv6 prefix
?summary-prefix X:X:X:X::X/<0-128> :: not-advertise|Do not advertise when translating OSPF type-7 LSA ; tag|Set tag ; CR
?timers :: lsa|OSPFv3 LSA timers ; pacing|OSPFv3 pacing timers ; throttle|OSPFv3 throttle timers
## route-map
+ :: set ip next-hop verify-availability A.B.C.D <1-65535> track <1-1000> ; match source-protocol connected ; match source-protocol static
?set community {<1-4294967295>,aa:nn,gshut,internet,local-AS,no-advertise,no-export} :: <1-4294967295>|community number ; aa:nn|community number in aa:nn format ; additive|Add to the existing community ; gshut|Graceful Shutdown (well-known community) ; internet|Internet (well-known community) ; local-AS|Do not send outside local AS (well-known community) ; no-advertise|Do not advertise to any peer (well-known community) ; no-export|Do not export to next AS (well-known community) ; CR
?set community none :: CR
?match source-protocol {bgp,eigrp,ospf} :: <1-65535>|Process ID or autonomous system number ; CR
?continue :: <1-65535>|Route-map entry sequence number ; CR
description :: LINE|Comment for this route-map statement
match ip {address,next-hop,route-source} prefix-list :: WORD|IP prefix-list name
?match ip {address,next-hop,route-source} prefix-list WORD :: WORD|IP prefix-list name ; CR
?match ip {next-hop,route-source} :: <1-199>|IP access-list number ; <1300-2699>|IP access-list number (expanded range) ; WORD|IP standard access-list name ; prefix-list|Match entries of prefix-lists ; CR
?match ip {address,next-hop,route-source} {<1-199>,<1300-2699>} :: <1-199>|IP access-list number ; WORD|IP access-list name ; CR
match interface :: IF
?match ipv6 :: address|Match address of route or match packet ; next-hop|Match next-hop address of route ; route-source|Match advertising source address of route
?match ipv6 address :: WORD|IPv6 access-list name ; prefix-list|IPv6 prefix-list
?match ipv6 address prefix-list :: WORD|IPv6 prefix-list name
?match as-path :: <1-500>|AS path access-list ; CR
?match community :: <1-99>|Community-list number (standard) ; <100-500>|Community-list number (expanded) ; WORD|Community-list name
match length :: <0-2147483647>|Minimum packet length
match length <0-2147483647> :: <0-2147483647>|Maximum packet length
+ :: match length <0-2147483647> <0-2147483647>
?match local-preference :: <0-4294967295>|Preference value ; CR
?match metric :: <0-4294967295>|Metric value ; external|Match route using EIGRP external metric
match route-type :: external|external route (BGP, EIGRP and OSPF type 1/2) ; internal|internal route (including OSPF intra/inter area) ; level-1|IS-IS level-1 route ; level-2|IS-IS level-2 route ; local|locally generated route ; nssa-external|nssa-external route (OSPF type 1/2)
?match route-type {external,internal,level-1,level-2,local,nssa-external} :: CR
?match source-protocol :: bgp|Border Gateway Protocol (BGP) ; connected|Connected ; eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP) ; isis|ISO IS-IS ; ospf|Open Shortest Path First (OSPF) ; rip|Routing Information Protocol (RIP) ; static|Static routes
?match tag :: <0-4294967295>|Tag value ; A.B.C.D|Tag value in Dotted Decimal Format ; list|Route Tag List/Tag List Name
?set as-path prepend last-as :: <1-10>|Number of last-AS prepends
?set as-path replace :: any|Replace each AS number in the AS path with the local AS number ; WORD|AS number sequence
?set community :: <1-4294967295>|community number ; aa:nn|community number in aa:nn format ; additive|Add to the existing community ; gshut|Graceful Shutdown (well-known community) ; internet|Internet (well-known community) ; local-AS|Do not send outside local AS (well-known community) ; no-advertise|Do not advertise to any peer (well-known community) ; no-export|Do not export to next AS (well-known community) ; none|No community attribute
set default :: interface|Default output interface
set {interface,default interface} :: IF
?set ip default :: next-hop|Next hop along path
?set ip default next-hop :: A.B.C.D|IP address of next hop ; verify-availability|Verify if default nexthop is reachable
?set ip address :: prefix-list|IP prefix-list
set ip df :: <0-1>|Don't fragment bit
set ip next-hop {peer-address,self} :: CR
?set ip next-hop recursive :: A.B.C.D|IP address of recursive next hop
?set ip next-hop verify-availability :: A.B.C.D|IP address of next hop ; CR
?set ip next-hop verify-availability A.B.C.D :: <1-65535>|Sequence to insert into next-hop list
?set ip next-hop verify-availability A.B.C.D <1-65535> :: track|Set the next hop depending on the state of a tracked object
?set ip next-hop verify-availability A.B.C.D <1-65535> track :: <1-1000>|tracked object number
?set ip precedence :: <0-7>|Precedence value ; critical|Set critical precedence (5) ; flash|Set flash precedence (3) ; flash-override|Set flash override precedence (4) ; immediate|Set immediate precedence (2) ; internet|Set internetwork control precedence (6) ; network|Set network control precedence (7) ; priority|Set priority precedence (1) ; routine|Set routine precedence (0) ; CR
?set ip vrf :: WORD|VPN Routing/Forwarding instance name
?set ipv6 :: address|Set IP address ; default|Set default information ; next-hop|IPv6 Next hop ; precedence|Set precedence field
?set metric :: <0-4294967295>|Metric value or Bandwidth in Kbits per second ; +|Add metric ; -|Subtract metric
set metric-type :: external|IS-IS external metric ; internal|IS-IS internal metric or Use IGP metric as the MED for BGP ; type-1|OSPF external type 1 metric ; type-2|OSPF external type 2 metric
+ :: set metric-type {external,internal,type-1,type-2} ; set origin {igp,incomplete} ; set weight <0-65535> ; set ip df <0-1>
?set origin :: igp|local IGP ; incomplete|unknown heritage
?set tag :: <0-4294967295>|Tag value ; A.B.C.D|Tag value in Dotted Decimal Format
set weight :: <0-65535>|Weight value
set vrf :: WORD|VPN Routing/Forwarding instance name
## if
+ :: ip arp gratuitous {local,none} ; encapsulation dot1Q <1-4094> second-dot1q any ; arp arpa ; no ip address ; cdp tlv {app,location} ; udld port
?ip address dhcp hostname :: WORD|hostname string
?ip address dhcp client-id :: IF
?carrier-delay msec :: <0-1000>|Carrier Transitions delay milliseconds
ip :: hold-time|Configures EIGRP-IPv4 hold time ; next-hop-self|Configures EIGRP-IPv4 next-hop-self
ip next-hop-self :: eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
+ :: ip next-hop-self eigrp <1-65535>
+ :: cdp enable ; channel-group <1-128> mode {active,auto,desirable,on,passive} ; channel-protocol {lacp,pagp} ; duplex {auto,full,half} ; speed {10,100,1000,nonegotiate} ; dot1x pae {authenticator,both,supplicant} ; ip access-group {<1-199>,<1300-2699>,WORD} {in,out} ; ip address A.B.C.D A.B.C.D secondary ; ip arp inspection trust ; ip arp inspection limit none ; ip dhcp snooping trust ; ip flow {ingress,egress} ; ip local-proxy-arp ; ip mask-reply ; ip nat enable ; ip ospf authentication {message-digest,null} ; ip ospf {mtu-ignore,shutdown,flood-reduction} ; ip ospf network {broadcast,non-broadcast,point-to-point} ; ip verify source mac-check ; ipv6 address autoconfig ; ipv6 {enable,cef,redirects,unreachables} ; lacp rate {fast,normal} ; lldp {receive,transmit} ; no keepalive ; shutdown ; spanning-tree bpduguard {disable,enable} ; spanning-tree bpdufilter {disable,enable} ; spanning-tree guard {loop,none,root} ; spanning-tree link-type {point-to-point,shared} ; spanning-tree portfast {disable,network,trunk} ; spanning-tree portfast edge trunk ; storm-control action {shutdown,trap} ; switchport {host,autostate} ; switchport access vlan dynamic ; switchport mode {access,dot1q-tunnel,trunk} ; switchport mode dynamic {auto,desirable} ; switchport mode private-vlan {promiscuous,trunk} ; switchport port-security violation {protect,restrict,shutdown} ; switchport trunk allowed vlan {all,none} ; switchport trunk encapsulation {dot1q,isl,negotiate} ; switchport trunk native vlan tag ; switchport voice vlan {dot1p,none,untagged} ; tunnel mode gre {ip,ipv6,multipoint} ; tunnel mode ipsec {ipv4,ipv6} ; tunnel protection ipsec profile WORD shared ; udld port {aggressive,disable} ; vrrp <1-255> shutdown ; access-session {closed,port-control force-authorized,port-control force-unauthorized} ; authentication {open,periodic} ; authentication port-control {force-authorized,force-unauthorized} ; device-tracking ; standby <0-4095> track <1-1000> {shutdown,decrement <1-255>} ; standby use-bia ; port-channel standalone-disable ; standby <0-4095> priority <0-255> ; standby <0-4095> timers <1-254> <2-255> ; standby version <1-2> ; vrrp <1-255> priority <1-254> ; switchport access vlan <1-4094> ; switchport trunk native vlan <1-4094> ; ip ospf {cost <1-65535>,priority <0-255>,hello-interval <1-65535>,dead-interval <1-65535>} ; bfd interval <50-9999> min_rx <50-9999> multiplier <3-50> ; ip dhcp snooping limit rate <1-2048>
?speed auto :: 10|Include 10 Mbps in auto-negotiation advertisement ; 100|Include 100 Mbps in auto-negotiation advertisement ; 1000|Include 1000 Mbps in auto-negotiation advertisement ; CR
?arp :: arpa|Standard arp protocol ; timeout|Set ARP cache timeout
arp timeout :: <0-2147483>|Seconds
?auto :: qos|Configure AutoQoS
?bandwidth inherit :: <1-10000000>|Bandwidth in kilobits ; CR
?bfd echo :: CR
bfd template :: WORD|Name of the template
?carrier-delay :: <0-60>|Carrier Transitions delay seconds ; msec|delay specified in milliseconds
?cdp tlv :: app|Application TLV ; location|Location TLV
?channel-group auto :: CR
?crypto :: ipsec|Set IPSec parameters ; map|Assign a Crypto Map
?crypto map :: WORD|Crypto Map tag
?crypto ipsec :: client|Specify client-related commands ; df-bit|Handling of encapsulated DF bit ; fragmentation|Handling of fragmentation of near-MTU sized packets
?dampening :: <1-30>|Half-life time for penalty ; CR
delay :: <1-16777215>|Throughput delay (tens of microseconds)
+ :: delay <1-16777215> ; arp timeout <0-2147483>
?dot1x {max-reauth-req,max-req,max-start} :: <1-10>|Enter a value between 1 and 10
?dot1x credentials :: WORD|Credentials profile name
?dot1x timeout :: auth-period|Timeout for supplicant reply ; held-period|Timeout for authentication retries ; quiet-period|QuietPeriod in Seconds ; ratelimit-period|Ratelimit Period in seconds ; server-timeout|Timeout for Radius Retries ; start-period|Timeout for EAPOL-start retries ; supp-timeout|Timeout for supplicant reply ; tx-period|Timeout for supplicant retries
?dot1x timeout {auth-period,held-period,quiet-period,ratelimit-period,server-timeout,start-period,supp-timeout,tx-period} :: <1-65535>|Enter a value between 1 and 65535
?flowcontrol :: receive|receive pause frames ; send|send pause frames
flowcontrol {receive,send} :: desired|Allow but do not require flow-control packets on port ; off|Disable flow-control packets on port ; on|Enable flow-control packets on port
+ :: flowcontrol {receive,send} {desired,off,on}
hold-queue :: <0-240000>|Queue length
hold-queue <0-240000> :: in|Input queue ; out|Output queue
+ :: hold-queue <0-240000> {in,out}
?ip address dhcp :: client-id|Specify client-id to use ; hostname|Specify value for hostname option ; CR
ip address pool :: WORD|Name of the DHCP pool
?ip arp gratuitous :: local|Accept only local gratuitous arps ; none|Ignore gratuitous arps
ip arp timeout :: <0-2147483>|Seconds
?ip arp inspection limit rate <0-2048> :: burst|Configure Burst parameters for ARP packets ; CR
?ip arp inspection limit rate <0-2048> burst :: interval|Configure Burst interval for ARP packets
ip authentication :: key-chain|key-chain ; mode|mode
ip authentication key-chain :: eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
ip authentication key-chain eigrp :: <1-65535>|Autonomous system number
ip authentication key-chain eigrp <1-65535> :: WORD|name of key-chain
ip authentication mode :: eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
ip authentication mode eigrp :: <1-65535>|Autonomous system number
ip authentication mode eigrp <1-65535> :: md5|Keyed message digest
+ :: ip authentication key-chain eigrp <1-65535> WORD ; ip authentication mode eigrp <1-65535> md5
ip bandwidth-percent :: eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
ip bandwidth-percent eigrp :: <1-65535>|Autonomous system number
ip bandwidth-percent eigrp <1-65535> :: <1-999999>|Maximum bandwidth percentage that EIGRP may use
ip {hello-interval,hold-time} :: eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP)
ip {hello-interval,hold-time} eigrp :: <1-65535>|Autonomous system number
ip {hello-interval,hold-time} eigrp <1-65535> :: <1-65535>|Seconds
ip {next-hop-self,split-horizon} eigrp :: <1-65535>|Autonomous system number
ip split-horizon :: eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP) ; CR
+ :: ip bandwidth-percent eigrp <1-65535> <1-999999> ; ip {hello-interval,hold-time} eigrp <1-65535> <1-65535> ; ip split-horizon eigrp <1-65535> ; ip arp timeout <0-2147483>
?ip dhcp client :: broadcast-flag|Set the broadcast flag ; client-id|Specify client-id to use ; default-router|Default router option ; hostname|Specify value for hostname option ; lease|Specify a requested lease time ; request|Specify options to request from the server ; route|DHCP Client route option ; update|Dynamic DNS update
?ip dhcp relay :: information|DHCP relay information option ; source-interface|Set source interface for relayed messages
?ip dhcp relay information :: check-reply|Validate relay information in BOOTREPLY ; option|Insert relay information in BOOTREQUEST ; option-insert|Insert relay information in BOOTREQUEST ; policy-action|Define reforwarding policy ; trusted|Received DHCP packet may contain relay info option with zero giaddr
?ip dhcp relay source-interface :: IF
?ip dhcp snooping information :: option|DHCP Snooping information option
?ip dhcp snooping information option :: allow-untrusted|DHCP Snooping information option allow-untrusted
?ip dhcp snooping vlan :: <1-4094>|DHCP Snooping vlan number
?ip directed-broadcast :: <1-199>|A standard IP access list number ; <1300-2699>|A standard IP expanded access list number ; CR
ip flow monitor WORD sampler :: WORD|Flow Sampler name
ip helper-address global :: A.B.C.D|IP destination address
?ip helper-address vrf :: WORD|VRF name
?ip helper-address vrf WORD :: A.B.C.D|IP destination address
ip helper-address A.B.C.D :: CR
?ip igmp :: access-group|IGMP group access group ; join-group|IGMP join multicast group ; querier-timeout|IGMP previous querier timeout ; query-interval|IGMP host query interval ; query-max-response-time|IGMP max query response value ; snooping|IGMP snooping ; static-group|IGMP static multicast group ; version|IGMP version
ip igmp version :: <1-3>|version number
ip igmp query-interval :: <1-18000>|Query interval in seconds
?ip igmp {join-group,static-group} :: A.B.C.D|IP group address
ip nbar :: protocol-discovery|Enable protocol discovery
?ip ospf authentication-key :: <0-7>|Encryption type (0 for not yet encrypted, 7 for proprietary) ; LINE|The OSPF password (key)
ip ospf message-digest-key <1-255> md5 <0-7> :: LINE|The OSPF password (key)
?ip ospf bfd :: disable|Disable BFD on this interface ; CR
+ :: ip ospf bfd disable ; ip ospf database-filter all out ; ip ospf resync-timeout <1-65535> ; ip ospf retransmit-interval <1-65535> ; ip ospf transmit-delay <1-65535>
ip ospf database-filter :: all|Filter all LSA
ip ospf database-filter all :: out|Outgoing LSA
ip ospf dead-interval minimal :: hello-multiplier|Set multiplier for Hellos
ip ospf dead-interval minimal hello-multiplier :: <3-20>|Number of Hellos sent within 1 second
+ :: ip ospf dead-interval minimal hello-multiplier <3-20>
?ip ospf demand-circuit :: ignore|Ignore demand circuit auto-negotiation requests ; CR
?ip ospf lls :: disable|Disable LLS on this interface ; CR
?ip ospf prefix-suppression :: disable|Disable prefix suppression ; CR
ip ospf network point-to-multipoint :: non-broadcast|Specify non-broadcast point-to-mpoint network ; CR
+ :: ip ospf network point-to-multipoint non-broadcast
ip ospf {resync-timeout,retransmit-interval,transmit-delay} :: <1-65535>|Seconds
ip ospf ttl-security :: disable|Disable TTL Security on this interface ; hops|maximum number of IP hops allowed ; CR
ip ospf ttl-security hops :: <1-254>|maximum number of hops allowed
+ :: ip ospf ttl-security {disable,hops <1-254>}
?ip ospf <1-65535> area {<0-4294967295>,A.B.C.D} :: secondaries|Include or exclude secondary IP addresses ; CR
?ip ospf <1-65535> area {<0-4294967295>,A.B.C.D} secondaries :: none|Do not advertise secondary IP addresses
?ip pim :: bfd|BFD parameters ; bidir-neighbor-filter|PIM Bidir-capable peering filter ; bsr-border|Border of PIM domain ; dense-mode|Enable PIM dense-mode operation ; dr-priority|PIM router DR priority ; neighbor-filter|PIM peering filter ; passive|Enable PIM passive interface operation ; query-interval|PIM router query interval ; sparse-dense-mode|Enable PIM sparse-dense-mode operation ; sparse-mode|Enable PIM sparse-mode operation
+ :: ip pim {bfd,bsr-border,dense-mode,passive,sparse-dense-mode,sparse-mode}
?ip route-cache :: cef|Enable Cisco Express Forwarding ; flow|Enable Flow fast-switching cache ; policy|Enable fast-switching policy cache for outgoing packets ; same-interface|Enable fast-switching on the same interface ; CR
ip summary-address eigrp <1-65535> {A.B.C.D A.B.C.D,A.B.C.D/nn} leak-map :: WORD|Route-map name
?ip summary-address eigrp <1-65535> A.B.C.D/nn :: <1-255>|Administrative distance ; leak-map|Allow dynamic prefixes based on the leak-map ; CR
?ip summary-address rip :: A.B.C.D|IP address
?ip summary-address rip A.B.C.D :: A.B.C.D|IP network mask
?ip summary-address eigrp <1-65535> {A.B.C.D A.B.C.D,A.B.C.D/nn} {<1-255>,leak-map WORD} :: CR
?ip tcp adjust-mss :: <500-1460>|Maximum segment size in bytes
?ip tcp compression-connections :: <3-256>|Number of connections
?ip tcp header-compression :: iphc-format|Compress using IPHC format ; passive|Compress only for destinations which send compressed headers ; CR
ip unnumbered :: IF
?ip unreachables :: CR
?ip verify source tracking :: CR
?ip verify unicast notification :: threshold|Set the drop rate threshold
ip verify unicast source reachable-via any :: allow-default|Allow default route to match when checking source address ; <1-199>|A standard or extended IP access list number ; <1300-2699>|A standard or extended IP expanded access list number ; CR
?ip verify unicast source reachable-via {any allow-default,rx allow-self-ping,rx allow-default allow-self-ping,rx l2-src} :: CR
?ip virtual-reassembly :: drop-fragments|drop all fragments ; in|Apply on ingress ; max-fragments|Maximum number of fragments per reassembly ; max-reassemblies|Maximum number of concurrent reassemblies ; out|Apply on egress ; timeout|Timeout for reassembly ; CR
?ip vrf :: forwarding|Configure forwarding table ; receive|Add Interface Address into VRF Table
?ip vrf forwarding :: WORD|Table name
ip nhrp authentication :: WORD|NHRP Authentication key
?ip nhrp group :: WORD|NHRP group name
ip nhrp holdtime :: <1-65535>|advertised NHRP holdtime in seconds
ip nhrp max-send :: <1-65535>|number of packets
ip nhrp max-send <1-65535> :: every|set interval
ip nhrp max-send <1-65535> every :: <10-65535>|interval in seconds
ip nhrp map A.B.C.D :: A.B.C.D|IP NBMA address ; X:X:X:X::X|IPv6 NBMA address
?ip nhrp map A.B.C.D {A.B.C.D,X:X:X:X::X} :: CR
?ip nhrp map group :: WORD|NHRP group name
+ :: ip nhrp authentication WORD ; ip nhrp holdtime <1-65535> ; ip nhrp max-send <1-65535> every <10-65535> ; ip nhrp server-only
?ip nhrp registration :: no-unique|Don't set unique flag ; timeout|Registration timeout
?ip nhrp registration timeout :: <1-65535>|Registration timeout in seconds
?ip nhrp redirect timeout :: <2-30>|Interval in seconds
?ip nhrp nhs {A.B.C.D,A.B.C.D nbma A.B.C.D,A.B.C.D nbma A.B.C.D multicast} {priority,cluster} :: <0-255>|Priority or cluster number
?ip nhrp nhs dynamic :: nbma|Specify NBMA address or FQDN
?ip nhrp nhs fallback :: <0-60>|Fallback time in seconds
?ip nhrp nhs cluster :: <0-10>|Cluster number
ipv6 address {WORD,X:X:X:X::X/<0-128>} :: anycast|Configure as an anycast ; eui-64|Use eui-64 interface identifier ; CR
?ipv6 address WORD :: X:X:X:X::X/<0-128>|IPv6 prefix sub-bits
?ipv6 address X:X:X:X::X/<0-128> {anycast,eui-64} :: CR
ipv6 address X:X:X:X::X :: link-local|Use link-local address
+ :: ipv6 address X:X:X:X::X link-local
?ipv6 address dhcp :: rapid-commit|Enable Rapid-Commit ; CR
?ipv6 dhcp client :: information|Configure information refresh option ; pd|Prefix-Delegation ; request|Request an option ; vendor-class|Set vendor class
?ipv6 dhcp relay :: destination|Configure relay destination ; option|Relay agent option ; source-interface|Set source interface for relayed messages ; trust|Trust the relay agent
ipv6 dhcp relay destination :: X:X:X:X::X|IPv6 address ; global|Relay destination is in the global table ; vrf|Relay destination VRF
?ipv6 dhcp relay destination X:X:X:X::X :: IF ; CR
?ipv6 dhcp server {WORD allow-hint,WORD rapid-commit,WORD preference <0-255>,automatic} :: CR
ipv6 dhcp server WORD preference :: <0-255>|Preference value
ipv6 eigrp :: <1-65535>|Autonomous system number
?ipv6 mtu :: <1280-9216>|MTU (bytes)
?ipv6 nd {ns-interval,reachable-time} :: <0-3600000>|Interval in milliseconds
?ipv6 nd prefix :: X:X:X:X::X/<0-128>|IPv6 prefix ; default|Specify prefix default parameters ; framed-ipv6-prefix|Prefix from RADIUS
?ipv6 nd prefix {X:X:X:X::X/<0-128>,default} :: <0-4294967295>|Valid Lifetime (secs) ; at|Expire prefix at a specific time/date ; infinite|Infinite Valid Lifetime ; no-advertise|Do not advertise prefix ; no-autoconfig|Do not use prefix for autoconfiguration ; CR
?ipv6 nd other-config-flag :: CR
ipv6 nd router-preference :: High|High default router preference ; Low|Low default router preference ; Medium|Medium default router preference
ipv6 nd ra hop-limit :: unspecified|Advertise zero as the hop limit
?ipv6 nd ra {interval,lifetime} :: <0-9000>|Seconds
?ipv6 nd ra mtu :: suppress|Suppress the MTU option
?ipv6 nd ra suppress all :: CR
?ipv6 nd ra dns :: server|DNS server ; search-list|DNS search list
?ipv6 nd raguard attach-policy {vlan,WORD vlan} :: <1-4094>|VLAN list ; add|Add VLANs ; all|All VLANs ; except|All VLANs except ; none|No VLANs ; remove|Remove VLANs
?ipv6 ospf {<1-65535> area <0-4294967295>,<1-65535> area A.B.C.D} :: instance|Set the OSPF instance ; CR
?ipv6 ospf authentication :: ipsec|Use IPsec authentication ; null|Use no authentication
?ipv6 ospf {cost,dead-interval,hello-interval,retransmit-interval,transmit-delay} :: <1-65535>|Value
ipv6 ospf network :: broadcast|Specify OSPF broadcast multi-access network ; non-broadcast|Specify OSPF NBMA network ; point-to-multipoint|Specify OSPF point-to-multipoint network ; point-to-point|Specify OSPF point-to-point network
ipv6 ospf priority :: <0-255>|Priority
?ipv6 ospf encryption :: ipsec|Use IPsec encryption ; null|Use no encryption
+ :: ipv6 ospf network {broadcast,non-broadcast,point-to-point} ; ipv6 ospf mtu-ignore ; ipv6 ospf priority <0-255>
?ipv6 router :: eigrp|Enhanced Interior Gateway Routing Protocol (EIGRP) ; isis|IS-IS Routing for IPv6 ; ospf|OSPF ; rip|IPv6 Routing Information Protocol (RIPv6)
ipv6 unnumbered :: IF
?ipv6 verify :: unicast|Enable per packet validation for unicast
?keepalive :: <0-32767>|Keepalive period (default 10 seconds) ; CR
?keepalive <0-32767> :: <1-255>|Keepalive retries ; CR
lacp max-bundle :: <1-8>|Max number of ports to bundle in this Port Channel
?lacp min-bundle :: <1-8>|Min number of ports to bundle in this Port Channel
?lldp med-tlv-select :: inventory-management|LLDP MED Inventory Management TLV ; location|LLDP MED Location TLV ; network-policy|LLDP MED Network Policy TLV ; power-management|LLDP MED Power Management TLV
?lldp tlv-select :: power-management|IEEE 802.3 DTE Power via MDI TLV
?logging :: event|Interface events
?logging event :: bundle-status|BUNDLE/UNBUNDLE messages ; link-status|UPDOWN and CHANGE messages ; spanning-tree|Spanning-tree Interface events ; status|Spanning-tree state change messages ; subif-link-status|Sub-interface UPDOWN and CHANGE messages ; trunk-status|TRUNK status messages
?mac :: access-group|MAC access-group configuration commands
?mac access-group :: WORD|ACL name
?mtu :: <64-9216>|MTU size in bytes
negotiation :: auto|Enable link autonegotiation
+ :: negotiation auto ; lacp max-bundle <1-8>
?ntp :: broadcast|Configure NTP broadcast service ; disable|Disable NTP traffic (both IP and IPv6) ; multicast|Configure NTP multicast service
?pagp :: learn-method|PAgP port learning method ; port-priority|PAgP port priority ; timer|PAGP timer
?power :: inline|Inline power configuration ; efficient-ethernet|Energy efficient ethernet
?power inline :: auto|Automatically detect and power inline devices ; consumption|Configure the inline device consumption ; never|Never apply inline power ; police|Police the power drawn on the port ; port|Configure Port Power Level ; static|High priority inline power interface
?power inline {auto,never} :: CR
?service-policy type :: control|Configure control policy ; inspect|Configure CBAC Policy Map
?snmp :: ifindex|Persist ifindex for the interface ; trap|Allow a specific SNMP trap
?snmp trap :: link-status|Allow SNMP LINKUP and LINKDOWN traps ; mac-notification|MAC Address notification for the interface
spanning-tree cost :: <1-200000000>|port path cost
?spanning-tree port-priority :: <0-240>|port priority in increments of 16
spanning-tree mst :: WORD|MST instance list, example 0,2-4,6,8-12
?spanning-tree mst WORD :: cost|Change the interface spanning tree path cost for an instance ; port-priority|Change the spanning tree port priority for an instance
spanning-tree vlan :: WORD|vlan range, example: 1,3-5,7,9-11
?spanning-tree vlan WORD :: cost|Change an interface's per VLAN spanning tree path cost ; port-priority|Change an interface's spanning tree port priority
?spanning-tree {mst,vlan} WORD cost :: <1-200000000>|Change an interface's per VLAN spanning tree path cost
?spanning-tree {mst,vlan} WORD port-priority :: <0-240>|port priority in increments of 16
+ :: spanning-tree cost <1-200000000>
standby <0-4095> authentication md5 key-string {0,7} :: WORD|Key string (64 chars max)
standby <0-4095> authentication md5 key-string WORD timeout :: <0-32767>|Timeout in seconds
standby <0-4095> authentication text :: WORD|Plain text authentication string (8 chars max)
?standby <0-4095> follow :: WORD|Name of HSRP group to follow
standby <0-4095> mac-address :: H.H.H|MAC address
standby <0-4095> name :: WORD|name string
standby <0-4095> preempt delay {reload,sync,minimum <0-3600> reload,minimum <0-3600> sync} :: <0-3600>|Number of seconds to delay
?standby <0-4095> preempt delay {reload,sync,minimum <0-3600> reload,minimum <0-3600> sync} <0-3600> :: minimum|Delay at least this long ; reload|Delay after reload ; sync|Wait for IP redundancy clients ; CR
standby <0-4095> timers msec :: <15-999>|Hello interval in milliseconds
?standby <0-4095> timers msec <15-999> :: <1-255>|Hold time in seconds ; msec|Specify hold time in milliseconds
?standby <0-4095> timers msec <15-999> msec :: <50-3000>|Hold time in milliseconds
standby <0-4095> ip A.B.C.D :: secondary|Make this IP address a secondary virtual IP address ; CR
+ :: standby <0-4095> ip A.B.C.D secondary ; standby <0-4095> authentication text WORD ; standby <0-4095> name WORD ; standby <0-4095> mac-address H.H.H ; standby bfd
standby delay :: minimum|Minimum delay ; reload|Delay after reload
?standby delay {minimum,reload} :: <0-10000>|Number of seconds to delay
standby {authentication,follow,ip,ipv6,mac-address,name,preempt,priority,timers,track} => standby <0-4095> $1
?standby mac-refresh :: <0-255>|Number of seconds between refreshes
?standby redirect :: disable|Disable sending of ICMP Redirect messages from this interface ; enable|Allow sending of ICMP Redirect messages from this interface ; timers|Adjust redirect timers ; unknown|Allow redirects to non-HSRP routers ; CR
?standby bfd :: CR
spanning-tree bpdufilter :: disable|Disable BPDU filtering for this interface ; enable|Enable BPDU filtering for this interface
?storm-control broadcast level :: <0.00 - 100.00>|Enter rising threshold ; bps|Enter suppression level in bits per second ; pps|Enter suppression level in packets per second
?storm-control broadcast level {bps,pps} :: WORD|Enter rising threshold
?switchport access vlan name :: WORD|Name of the VLAN
?switchport voice vlan name :: WORD|Name of the VLAN
switchport port-security aging :: static|Enable aging for configured secure addresses ; time|Port-security aging time ; type|Port-security aging type
switchport port-security aging time :: <1-1440>|Aging time in minutes. Enter a value between 1 and 1440
switchport port-security aging type :: absolute|Absolute aging (default) ; inactivity|Aging based on inactivity time period
+ :: switchport port-security aging {static,time <1-1440>,type absolute,type inactivity}
?switchport port-security mac-address forwarding-table :: CR
?switchport port-security mac-address sticky :: H.H.H|48 bit mac address ; vlan|set VLAN ID of the VLAN on which this address can be learned ; CR
?switchport port-security mac-address H.H.H :: vlan|set VLAN ID of the VLAN on which this address can be learned ; CR
?switchport port-security maximum <1-4097> :: vlan|Max secure addresses per vlan ; CR
?switchport priority :: default|Set a priority for untagged traffic ; extend|Set a priority for appliance
?switchport trunk pruning :: vlan|Set VLANs enabled for pruning when interface is in trunking mode
?switchport private-vlan association :: host|Set the private VLAN host association ; mapping|Set the private VLAN promiscuous mapping
switchport private-vlan mapping :: <2-4094>|Primary normal range VLAN ID of the private VLAN promiscuous port mapping ; trunk|Set the private vlan trunk configuration
?switchport private-vlan mapping <2-4094> :: WORD|Secondary VLAN IDs of the private VLAN promiscuous port mapping ; add|Add a VLAN to private VLAN list ; remove|Remove a VLAN from private VLAN list
?switchport private-vlan mapping <2-4094> {add,remove} :: WORD|Secondary VLAN IDs
?switchport trunk allowed vlan except :: WORD|VLAN IDs of the allowed VLANs when this port is in trunking mode
?switchport trunk allowed vlan remove :: WORD|VLAN IDs of disallowed VLANS when this port is in trunking mode
encapsulation dot1Q <1-4094> :: native|Make this as native vlan ; second-dot1q|Configure this subinterface as a 1Q-in-1Q subinterface ; CR
+ :: encapsulation dot1Q <1-4094> native
?encapsulation dot1Q <1-4094> second-dot1q :: <1-4094>|Second (inner) VLAN IDs ; any|Any second (inner) VLAN not explicitly configured on another subinterface
?tunnel bandwidth :: receive|Receive bandwidth ; transmit|Transmit bandwidth
?tunnel bandwidth {receive,transmit} :: <0-10000000>|Bandwidth in kilobits
tunnel checksum :: CR
?tunnel destination dynamic :: CR
tunnel key :: <0-4294967295>|key
+ :: tunnel key <0-4294967295>
?tunnel mode {ipip,ipv6ip} :: CR
?tunnel mode {ipip,ipv6ip} :: decapsulate-any|Decapsulate any ; 6to4|IPv6 automatic tunnelling using 6to4 ; isatap|IPv6 automatic tunnelling using ISATAP
tunnel path-mtu-discovery :: age-timer|Set PMTUD aging timer ; min-mtu|Min pmtud mtu allowed ; CR
?tunnel protection ipsec profile WORD isakmp-profile :: WORD|ISAKMP profile name
?tunnel source dynamic :: CR
tunnel tos :: <0-255>|Tunnel TOS
tunnel ttl :: <1-255>|TTL
?tunnel vrf :: WORD|VPN Routing/Forwarding instance name ; multiplexing|Tunnel VRF multiplexing
+ :: tunnel tos <0-255> ; tunnel ttl <1-255>
?vrf forwarding WORD downstream :: WORD|Downstream VRF name
vrrp <1-255> address-family {ipv4,ipv6} :: CR
vrrp <1-255> authentication md5 key-chain :: LINE|name of key-chain
vrrp <1-255> authentication md5 key-string {0,7} :: WORD|Key string (64 chars max)
?vrrp <1-255> authentication md5 key-string WORD :: timeout|Set the timeout value ; CR
vrrp <1-255> authentication text :: WORD|Plain text authentication string (8 chars max)
vrrp <1-255> description :: LINE|Up to 80 characters describing this group
vrrp <1-255> ip A.B.C.D :: secondary|Specify an additional VRRP address for this group ; CR
vrrp <1-255> preempt delay :: minimum|Delay at least this long
vrrp <1-255> preempt delay minimum :: <0-3600>|Number of seconds to delay
vrrp <1-255> timers :: advertise|Set the Advertisement timer ; learn|Learn timer values from current Master
vrrp <1-255> timers advertise :: <1-255>|Advertisement interval in seconds ; msec|Specify time in milliseconds
vrrp <1-255> timers advertise msec :: <50-999>|Advertisement interval in milliseconds
vrrp <1-255> track <1-1000> decrement :: <1-255>|Decrement value
+ :: vrrp <1-255> ip A.B.C.D secondary ; vrrp <1-255> authentication text WORD ; vrrp <1-255> preempt delay minimum <0-3600> ; vrrp <1-255> timers learn ; vrrp <1-255> timers advertise <1-255> ; vrrp <1-255> timers advertise msec <50-999> ; vrrp <1-255> track <1-1000> decrement <1-255>
{access-session,authentication} control-direction :: both|Control traffic in both directions ; in|Control inbound traffic only
{access-session,authentication} host-mode :: multi-auth|Multiple Authentication Mode ; multi-domain|Multiple Domain Mode ; multi-host|Multiple Host Mode ; single-host|SINGLE HOST Mode
+ :: {access-session,authentication} control-direction {both,in} ; {access-session,authentication} host-mode {multi-auth,multi-domain,multi-host,single-host}
?authentication event :: fail|Configure failed authentication actions/parameters ; linksec|Configure link security actions/parameters ; no-response|Configure non-responsive host actions/parameters ; server|Configure actions for AAA server events
?authentication {order,priority} :: dot1x|Authentication method dot1x allowed ; mab|Authentication method mab allowed ; webauth|Authentication method webauth allowed
?authentication {order,priority} {dot1x,mab} :: dot1x|Authentication method dot1x allowed ; mab|Authentication method mab allowed ; webauth|Authentication method webauth allowed ; CR
?authentication timer :: inactivity|Interval in seconds after which if there is no activity then the client is unauthorized ; reauthenticate|Time in seconds after which an automatic re-authentication should be initiated ; restart|Interval in seconds after which an attempt should be made to authenticate an unauthorized port
?authentication timer {inactivity,reauthenticate,restart} :: <1-65535>|Seconds ; server|Obtain the value from the server
authentication violation :: protect|Configure port to be protected ; replace|Remove existing session and add the new one ; restrict|Generate warning ; shutdown|Configure action as shutdown
+ :: authentication violation {protect,replace,restrict,shutdown}
?authentication fallback :: WORD|Fallback profile name
?port-channel port :: load-balance|Load balance method
?port-channel {load-defer,load-balance} :: CR
## line
+ :: activation-character {CHAR,default,none} ; escape-character {CHAR,default,none} ; transport {input,output} {ssh telnet,telnet ssh} ; session-timeout <0-35791> output
+ :: {exec,motd-banner,shutdown,logging synchronous,login local,login authentication default} ; access-class {<1-199>,<1300-2699>,WORD} out ; transport {input,output} {all,none,ssh,telnet} ; transport preferred {none,ssh,telnet} ; exec-timeout <0-35791> <0-2147483> ; privilege level <0-15> ; login authentication WORD
access-class {<1-199>,<1300-2699>,WORD} in :: vrf-also|Same access list is applied for all VRFs ; CR
+ :: access-class {<1-199>,<1300-2699>,WORD} in vrf-also
?transport {input,output} {ssh,telnet} :: ssh|TCP/IP SSH protocol ; telnet|TCP/IP Telnet protocol ; CR
transport output :: all|All protocols ; none|No protocols ; ssh|TCP/IP SSH protocol ; telnet|TCP/IP Telnet protocol
transport preferred :: none|No protocols ; ssh|TCP/IP SSH protocol ; telnet|TCP/IP Telnet protocol
absolute-timeout :: <0-10000>|Absolute timeout interval in minutes
{activation-character,escape-character} :: CHAR|Character or its decimal equivalent ; default|Use default ; none|Disable
autocommand :: LINE|Appropriate EXEC command
history :: size|Set history buffer size
history size :: <0-256>|Size of history buffer
length :: <0-512>|Number of lines on screen (0 for no pausing)
width :: <0-512>|Number of characters on a screen line
location :: LINE|One line describing the terminal's location
logout-warning :: <0-4294967295>|Warning time in seconds ; CR
password {0,7} :: LINE|The line password
session-timeout :: <0-35791>|Session timeout interval in minutes
?session-timeout <0-35791> :: output|Include output traffic as well as input traffic ; CR
stopbits :: 1|One stop bit ; 1.5|One and one-half stop bits ; 2|Two stop bits
terminal-type :: WORD|Terminal type
+ :: absolute-timeout <0-10000> ; history size <0-256> ; length <0-512> ; width <0-512> ; stopbits {1,1.5,2} ; terminal-type WORD ; logout-warning <0-4294967295>
## vlan
+ :: media {ethernet,fastethernet,fd-net,fddi,tokenring,trn-net} ; backupcrf {disable,enable}
?{are,ste} :: <0-13>|Maximum number of hops for this VLAN
?backupcrf :: disable|Disable backup CRF ; enable|Enable backup CRF
?media :: ethernet|VLAN media type is Ethernet ; fastethernet|VLAN media type is Fast Ethernet ; fd-net|VLAN media type is FDDI net ; fddi|VLAN media type is FDDI ; tokenring|VLAN media type is Token Ring ; trn-net|VLAN media type is Token Ring net
mtu :: <576-18190>|Value of VLAN Maximum Tranmission Unit
{parent,tb-vlan1,tb-vlan2} :: <0-1005>|VLAN number
private-vlan association {add,remove} :: WORD|VLAN IDs of the private VLANs to be configured
ring :: <1-4095>|Ring Number of FDDI or Token Ring type VLANs
said :: <1-4294967294>|IEEE 802.10 SAID
state :: active|VLAN Active State ; suspend|VLAN Suspended State
stp :: type|Spanning tree type
+ :: remote-span ; shutdown ; private-vlan {community,isolated,primary} ; state {active,suspend} ; name WORD ; mtu <576-18190>
## mst
+ :: abort ; name WORD ; revision <0-65535>
?show :: current|Display the current MST configuration ; pending|Display the pending MST configuration ; CR
private-vlan :: synchronize|Set up the configuration for private VLANs
## std-nacl
?{deny,permit} {Hostname or A.B.C.D A.B.C.D,Hostname or A.B.C.D,any,host Hostname or A.B.C.D} log :: WORD|User defined cookie (max of 64 char) ; CR
## archive
+ :: maximum <1-14> ; time-period <1-525600> ; write-memory
?path {bootflash:,flash:,ftp:,http:,https:,scp:,tftp:} :: CR
log :: config|Logging changes to the running configuration
?rollback :: filter|Rollback filter ; retry|Rollback retry
## ip-sla
?{dhcp,tcp-connect,path-echo,path-jitter,udp-echo,udp-jitter,icmp-jitter} :: Hostname or A.B.C.D|Destination IP address or hostname
?dns :: WORD|Host name or IP address to be resolved
?{ftp,http} :: get|Get operation
?icmp-echo Hostname or A.B.C.D source-ip :: Hostname or A.B.C.D|Source IP address or hostname
?icmp-echo X:X:X:X::X :: source-interface|Source Interface (ingress icmp packet interface) ; source-ip|Source Address ; CR
## ip-sla-echo
+ :: frequency <1-604800> ; threshold <0-60000> ; timeout <0-604800000> ; verify-data
data-pattern :: WORD|Hex data pattern
?history :: buckets-kept|Maximum number of history buckets to collect ; distributions-of-statistics-kept|Maximum number of statistics distribution buckets to capture ; enhanced|Enable enhanced history collection ; filter|Add operation to History when... ; hours-of-statistics-kept|Maximum number of statistics hour groups to capture ; lives-kept|Maximum number of history lives to collect ; statistics-distribution-interval|Statistics distribution interval size
owner :: WORD|Owner of Entry
request-data-size :: <0-16384>|Number of bytes in payload
tag :: WORD|User defined tag
tos :: <0-255>|Type of Service Value
vrf :: WORD|vrf name
## keychain
key :: <0-2147483647>|Key identifier
## keychain-key
+ :: cryptographic-algorithm {hmac-sha-1,hmac-sha-256,hmac-sha-384,hmac-sha-512,md5}
key-string {0,7} :: LINE|The key string
?{accept-lifetime,send-lifetime} :: hh:mm:ss|Time to start ; local|Specify time in local timezone
?{accept-lifetime,send-lifetime} local :: hh:mm:ss|Time to start
?{accept-lifetime,send-lifetime} {hh:mm:ss,local hh:mm:ss} :: <1-31>|Day of the month to start ; MONTH|Month of the year to start
?{accept-lifetime,send-lifetime} {hh:mm:ss,local hh:mm:ss} <1-31> :: MONTH|Month of the year to start
?{accept-lifetime,send-lifetime} {hh:mm:ss,local hh:mm:ss} MONTH :: <1-31>|Day of the month to start
?{accept-lifetime,send-lifetime} {hh:mm:ss,local hh:mm:ss} {<1-31> MONTH,MONTH <1-31>} :: <1993-2035>|Year to start
?{accept-lifetime,send-lifetime} {hh:mm:ss,local hh:mm:ss} {<1-31> MONTH,MONTH <1-31>} <1993-2035> :: duration|Set key lifetime duration ; hh:mm:ss|Time to stop ; infinite|Never expires
?{accept-lifetime,send-lifetime} {hh:mm:ss,local hh:mm:ss} {<1-31> MONTH,MONTH <1-31>} <1993-2035> duration :: <1-2147483646>|Duration in seconds
?{accept-lifetime,send-lifetime} {hh:mm:ss,local hh:mm:ss} {<1-31> MONTH,MONTH <1-31>} <1993-2035> infinite :: CR
## ikev2-proposal
?encryption {3des,aes-cbc-128,aes-cbc-192,aes-cbc-256,des} :: 3des|3DES ; aes-cbc-128|AES-CBC-128 ; aes-cbc-192|AES-CBC-192 ; aes-cbc-256|AES-CBC-256 ; des|DES ; CR
?encryption {aes-gcm-128,aes-gcm-256} :: aes-gcm-128|AES-GCM-128 ; aes-gcm-256|AES-GCM-256 ; CR
?group {1,2,5,14,15,16,19,20,21,24} :: 1|DH 768 MODP ; 14|DH 2048 MODP ; 15|DH 3072 MODP ; 16|DH 4096 MODP ; 19|DH 256 ECP ; 2|DH 1024 MODP ; 20|DH 384 ECP ; 21|DH 521 ECP ; 24|DH 2048 (256 subgroup) MODP ; 5|DH 1536 MODP ; CR
?{integrity,prf} {md5,sha1,sha256,sha384,sha512} :: md5|Message Digest 5 ; sha1|Secure Hash Standard ; sha256|Secure Hash Standard 2 (256 bit) ; sha384|Secure Hash Standard 2 (384 bit) ; sha512|Secure Hash Standard 2 (512 bit) ; CR
prf :: md5|Message Digest 5 ; sha1|Secure Hash Standard ; sha256|Secure Hash Standard 2 (256 bit) ; sha384|Secure Hash Standard 2 (384 bit) ; sha512|Secure Hash Standard 2 (512 bit)
## ikev2-policy
+ :: match fvrf any
match :: address|Match address ; fvrf|Match fvrf
match address :: local|Match local address
match address local :: A.B.C.D|IP address of local peer ; X:X:X:X::X|IPv6 address of local peer
match fvrf :: WORD|VRF name ; any|Match any fvrf
## ikev2-keyring-peer
description :: LINE|Up to 128 characters describing this peer
hostname :: WORD|Hostname of the peer
identity :: address|IP address ; email|Email string ; fqdn|Fully qualified domain name ; key-id|key-id opaque string
identity address :: A.B.C.D|IP address ; X:X:X:X::X|IPv6 address
identity {email,fqdn,key-id} :: WORD|Identity string
pre-shared-key {0,6} :: LINE|Pre-shared key
?pre-shared-key {local,remote} :: 0|Specifies an UNENCRYPTED password will follow ; 6|Specifies an ENCRYPTED password will follow ; LINE|The UNENCRYPTED (cleartext) pre-shared key ; hex|Key entered in hex string
## ikev2-profile
?authentication {local,remote} {pre-share,rsa-sig,ecdsa-sig,eap} :: CR
?aaa :: accounting|Specify accounting method list ; authentication|Specify authentication method list ; authorization|Specify authorization method list
?config-exchange :: request|Config exchange request ; set|Config exchange set
description :: LINE|Up to 128 characters describing this profile
dpd :: <10-3600>|DPD R-U-THERE interval
dpd <10-3600> :: <2-60>|DPD Retry Interval
dpd <10-3600> <2-60> :: on-demand|Send DPD queries only as needed ; periodic|Send DPD queries at regular intervals
+ :: dpd <10-3600> <2-60> {on-demand,periodic} ; lifetime <120-86400> ; ivrf WORD ; shutdown ; match identity remote {email WORD,fqdn WORD,key-id WORD} ; identity local {address A.B.C.D,address X:X:X:X::X,email WORD,fqdn WORD,key-id WORD,dn} ; match fvrf {any,WORD} ; keyring local WORD
identity :: local|Specify the local IKE identity to use for the negotiation
identity local :: address|address ; dn|Distinguished Name ; email|Fully qualified email string ; fqdn|Fully qualified domain name string ; key-id|key-id opaque string - proprietary types of identification
identity local address :: A.B.C.D|IPv4 address ; X:X:X:X::X|IPv6 address
identity local {email,fqdn,key-id} :: WORD|Identity string
?initial-contact :: force|Force initial contact processing
ivrf :: WORD|VRF name
?keyring aaa :: WORD|AAA method list name
lifetime :: <120-86400>|lifetime in seconds
match address :: local|Match local address
match address local :: A.B.C.D|IP address of local peer ; X:X:X:X::X|IPv6 address of local peer ; interface|Interface
match certificate :: WORD|Certificate map name
match fvrf :: WORD|VRF name ; any|Match any fvrf
?match identity remote {email,fqdn} :: WORD|Identity string ; domain|match the domain part only
match identity remote key-id :: WORD|key-id opaque string
?nat :: keepalive|Set NAT keepalive interval
?pki :: trustpoint|Specify trustpoint
?virtual-template :: <1-4096>|Virtual-Template interface number
## ipsec-profile
description :: LINE|Up to 128 characters describing this profile
?redundancy :: WORD|Redundancy group name
?set pfs {group1,group2,group5,group14,group15,group16,group19,group20,group21,group24} :: CR
?set security-association :: dfbit|Handling of encapsulated DF bit ; dummy|Enable transmitting dummy packets ; ecn|Handling of ECN bit ; idle-time|Automatically delete IPSec SAs after a given idle period ; level|specify a security association granularity level for identities ; lifetime|security association lifetime ; replay|Set replay checking
set security-association lifetime :: days|Time-based key duration in days ; kilobytes|Volume-based key duration ; seconds|Time-based key duration
set security-association lifetime seconds :: <120-2592000>|Security association duration in seconds
?set security-association lifetime kilobytes :: <2560-4294967295>|Security association duration in kilobytes encrypted ; disable|Disable Volume-based Rekey
?set security-association lifetime days :: <1-30>|Security association duration in days
+ :: set security-association lifetime seconds <120-2592000> ; set ikev2-profile WORD ; responder-only ; set isakmp-profile WORD
## cfg-crypto-trans
mode transport :: require|Mode is required ; CR
+ :: mode tunnel ; mode transport require
## track
?delay {down <0-180> up,up <0-180> down} <0-180> :: CR
delay :: down|Delay down change notification ; up|Delay up change notification
delay {down,up} :: <0-180>|Seconds to delay
?delay {down,up} <0-180> :: down|Delay down change notification ; up|Delay up change notification ; CR
?delay {down <0-180> up,up <0-180> down} :: <0-180>|Seconds to delay
## dhcp-config
?hardware-address WORD {ethernet,ieee802,<0-255>} :: CR
?network A.B.C.D /nn or A.B.C.D secondary :: CR
?accounting :: WORD|Method list name
?address :: A.B.C.D|IP address
bootfile :: WORD|Specify the file name
?class :: WORD|Class name
client-name :: WORD|Client name
hardware-address :: WORD|Client hardware address
?hardware-address WORD :: <0-255>|Hardware type from the "Number Hardware Type" table of RFC 1700 ; ethernet|10Mb Ethernet ; ieee802|IEEE 802 networks ; CR
?import :: all|Import all supported options
+ :: lease infinite ; lease <0-365> <0-23> <0-59> ; domain-name WORD ; bootfile WORD ; client-name WORD ; import all ; remember ; vrf WORD
{netbios-name-server,next-server} :: Hostname or A.B.C.D|Server's name or IP address
netbios-name-server Hostname or A.B.C.D :: Hostname or A.B.C.D|Server's name or IP address ; CR
netbios-node-type :: b-node|Broadcast node ; h-node|Hybrid node ; m-node|Mixed node ; p-node|Peer-to-peer node
+ :: netbios-node-type {b-node,h-node,m-node,p-node}
?network A.B.C.D /nn or A.B.C.D :: secondary|Configure as secondary subnet ; CR
option <0-254> ascii :: WORD|NVT ASCII string
?option <0-254> hex :: WORD|Hexadecimal string ; none|Zero-length hexadecimal string
?option <0-254> instance :: <0-255>|Option instance
option <0-254> ip Hostname or A.B.C.D Hostname or A.B.C.D => option <0-254> ip Hostname or A.B.C.D
+ :: option <0-254> ascii WORD
?update :: arp|Client ARP table update ; dns|Dynamic DNS update
?utilization :: mark|Configure percentage utilization mark
## dhcpv6
bootfile-url :: WORD|Boot file URL
?information :: refresh|Information refresh option
?import :: dns-server|Import IPv6 name server ; domain-name|Import domain name ; information|Import information refresh ; nis|Import NIS ; nisp|Import NISP ; sip|Import SIP ; sntp|Import SNTP
?link-address :: X:X:X:X::X/<0-128>|IPv6 prefix
?prefix-delegation :: X:X:X:X::X/<0-128>|IPv6 prefix ; aaa|Acquire prefix from AAA ; pool|IPv6 prefix pool
?prefix-delegation pool :: WORD|IPv6 prefix pool
?address prefix X:X:X:X::X/<0-128> lifetime :: <60-4294967295>|Valid lifetime (secs) ; infinite|Infinite lifetime
?sntp :: address|SNTP server address
?vendor-specific :: <1-4294967295>|Vendor ID
## cc-policy
?lifetime {hour,minute,second} :: <0-59>|Value
copy :: WORD|Name of the policy to copy from
## nd-raguard
device-role {host,monitor,router,switch} :: CR
?hop-limit :: maximum|Maximum hop limit ; minimum|Minimum hop limit
{managed-config-flag,other-config-flag} :: off|Flag must be off ; on|Flag must be on
?match :: ipv6|Match IPv6 access list ; ra|Match RA prefix list
?router-preference :: maximum|Maximum allowed router preference
+ :: trusted-port ; {managed-config-flag,other-config-flag} {off,on}
## ipv6-acl
remark :: LINE|Comment up to 100 characters
sequence :: <1-4294967294>|Sequence number for this entry
?{deny,permit} {ipv6,tcp,udp,icmp} :: X:X:X:X::X/<0-128>|IPv6 source prefix x:x::y/<z> ; any|Any source prefix ; host|A single source host
?{deny,permit} {tcp,udp,icmp} {X:X:X:X::X/<0-128>,any} :: X:X:X:X::X/<0-128>|IPv6 destination prefix x:x::y/<z> ; any|Any destination prefix ; eq|Match only packets on a given port number ; gt|Match only packets with a greater port number ; host|A single destination host ; lt|Match only packets with a lower port number ; neq|Match only packets not on a given port number ; range|Match only packets in the range of port numbers
?{deny,permit} {ipv6,tcp,udp,icmp} host :: X:X:X:X::X|IPv6 source address
?{deny,permit} {ipv6,tcp,udp,icmp} {X:X:X:X::X/<0-128>,any} host :: X:X:X:X::X|IPv6 destination address
?{deny,permit} ipv6 {X:X:X:X::X/<0-128>,any} {X:X:X:X::X/<0-128>,any} {fragments,log,log-input} :: CR
?{deny,permit} ipv6 {X:X:X:X::X/<0-128>,any} {X:X:X:X::X/<0-128>,any} sequence :: <1-4294967294>|Sequence number for this entry
?{deny,permit} ipv6 {X:X:X:X::X/<0-128>,any} {X:X:X:X::X/<0-128>,any} time-range :: WORD|Time-range entry name
## time-range
absolute :: end|ending time and date ; start|starting time and date
?absolute {start,end} :: hh:mm|Starting or ending time
?periodic {Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday} :: hh:mm|Starting time ; Friday|Friday ; Monday|Monday ; Saturday|Saturday ; Sunday|Sunday ; Thursday|Thursday ; Tuesday|Tuesday ; Wednesday|Wednesday
## radius-server
key {0,6,7} :: LINE|The shared key
?address ipv4 {Hostname or A.B.C.D,Hostname or A.B.C.D auth-port <0-65535>} acct-port :: <0-65535>|Port number
?address ipv6 :: X:X:X:X::X|IPv6 address
retransmit :: <0-100>|Number of retries for a transaction (default is 3)
timeout :: <1-1000>|Wait time (default 5 seconds)
+ :: retransmit <0-100> ; timeout <1-1000> ; non-standard
## vrf
address-family ipv4 {multicast,unicast} :: CR
?address-family ipv6 :: multicast|Address Family modifier ; unicast|Address Family modifier ; CR
description :: LINE|Up to 244 characters describing this VRF
route-target :: ASN:nn|Target VPN Extended Community ; both|Both import and export Target-VPN community ; export|Export Target-VPN community ; import|Import Target-VPN community
route-target {both,export,import} :: ASN:nn|Target VPN Extended Community
?route-target {ASN:nn,both ASN:nn,export ASN:nn,import ASN:nn} :: CR
## vrf-af
+ :: exit-address-family
route-target :: ASN:nn|Target VPN Extended Community ; both|Both import and export Target-VPN community ; export|Export Target-VPN community ; import|Import Target-VPN community
route-target {both,export,import} :: ASN:nn|Target VPN Extended Community
?route-target {ASN:nn,both ASN:nn,export ASN:nn,import ASN:nn} :: CR
?{export,import} :: ipv4|Address family based VRF import/export ; map|Route-map based VRF import/export
?maximum :: routes|Maximum number of routes allowed
?maximum routes :: <1-4294967295>|Maximum number of routes allowed
## cmap,pmap,sec-zone,sec-zone-pair,flow-exporter,flow-monitor
description :: LINE|Description
## pmap-c
set :: cos|Set IEEE 802.1Q/ISL class of service/user priority ; dscp|Set DSCP in IP(v4) and IPv6 packets ; ip|Set IP specific values ; precedence|Set precedence in IP(v4) and IPv6 packets ; qos-group|Set QoS Group
?set {dscp,ip dscp} :: <0-63>|Differentiated services codepoint value ; af11|Match packets with AF11 dscp (001010) ; af12|Match packets with AF12 dscp (001100) ; af13|Match packets with AF13 dscp (001110) ; af21|Match packets with AF21 dscp (010010) ; af22|Match packets with AF22 dscp (010100) ; af23|Match packets with AF23 dscp (010110) ; af31|Match packets with AF31 dscp (011010) ; af32|Match packets with AF32 dscp (011100) ; af33|Match packets with AF33 dscp (011110) ; af41|Match packets with AF41 dscp (100010) ; af42|Match packets with AF42 dscp (100100) ; af43|Match packets with AF43 dscp (100110) ; cs1|Match packets with CS1(precedence 1) dscp (001000) ; cs2|Match packets with CS2(precedence 2) dscp (010000) ; cs3|Match packets with CS3(precedence 3) dscp (011000) ; cs4|Match packets with CS4(precedence 4) dscp (100000) ; cs5|Match packets with CS5(precedence 5) dscp (101000) ; cs6|Match packets with CS6(precedence 6) dscp (110000) ; cs7|Match packets with CS7(precedence 7) dscp (111000) ; default|Match packets with default dscp (000000) ; ef|Match packets with EF dscp (101110)
?set ip :: dscp|Set IP DSCP (DiffServ CodePoint) ; precedence|Set IP precedence ; tos|Set IP type of service
?set {cos,precedence,ip precedence} :: <0-7>|Value
?bandwidth remaining :: percent|% of the remaining bandwidth ; ratio|ratio for sharing excess bandwidth
bandwidth remaining {percent,ratio} :: <1-100>|Value
shape average percent :: <0-100>|Percentage
priority level :: <1-2>|Multi-level priority queue
queue-limit :: <1-8192000>|in bytes, <cr> for packets
random-detect :: discard-class-based|Enable discard-class-based WRED as drop policy ; dscp|parameters for each dscp value ; dscp-based|Enable dscp-based WRED as drop policy ; ecn|explicit congestion notification ; precedence|parameters for each precedence value ; precedence-based|Enable precedence-based WRED as drop policy ; CR
police cir percent :: <1-100>|Percentage of the interface bandwidth
+ :: pass ; random-detect {dscp-based,precedence-based,ecn}
?police {<8000-100000000000>,cir <8000-100000000000>} conform-action :: drop|drop packet ; set-dscp-transmit|set dscp and send it ; set-prec-transmit|rewrite packet precedence and send it ; transmit|transmit packet
police {<8000-100000000000>,cir <8000-100000000000>} conform-action {drop,transmit,set-dscp-transmit <0-63>,set-prec-transmit <0-7>} :: exceed-action|action when rate is within conform and conform + exceed burst ; CR
police {<8000-100000000000>,cir <8000-100000000000>} conform-action {drop,transmit,set-dscp-transmit <0-63>,set-prec-transmit <0-7>} exceed-action :: drop|drop packet ; set-dscp-transmit|set dscp and send it ; set-prec-transmit|rewrite packet precedence and send it ; transmit|transmit packet
police {<8000-100000000000>,cir <8000-100000000000>} conform-action {drop,transmit,set-dscp-transmit <0-63>,set-prec-transmit <0-7>} exceed-action {drop,transmit,set-dscp-transmit <0-63>,set-prec-transmit <0-7>} :: violate-action|action when rate is greater than conform + exceed burst ; CR
police {<8000-100000000000>,cir <8000-100000000000>} conform-action {drop,transmit,set-dscp-transmit <0-63>,set-prec-transmit <0-7>} exceed-action {drop,transmit,set-dscp-transmit <0-63>,set-prec-transmit <0-7>} violate-action :: drop|drop packet ; set-dscp-transmit|set dscp and send it ; set-prec-transmit|rewrite packet precedence and send it ; transmit|transmit packet
## pmap-c-police
{conform-action,exceed-action,violate-action} :: drop|drop packet ; set-cos-transmit|rewrite packet cos and send it ; set-dscp-transmit|set dscp and send it ; set-prec-transmit|rewrite packet precedence and send it ; transmit|transmit packet
+ :: {conform-action,exceed-action,violate-action} {drop,transmit}
## template
+ :: spanning-tree bpduguard {disable,enable} ; spanning-tree portfast {disable,network,trunk} ; spanning-tree guard {loop,none,root} ; spanning-tree link-type {point-to-point,shared}
spanning-tree guard :: loop|Set guard mode to loop guard on interface ; none|Set guard mode to none ; root|Set guard mode to root guard on interface
spanning-tree link-type :: point-to-point|Consider the interface as point-to-point ; shared|Consider the interface as shared
spanning-tree bpdufilter :: disable|Disable BPDU filtering for this interface ; enable|Enable BPDU filtering for this interface
spanning-tree cost :: <1-200000000>|port path cost
spanning-tree port-priority :: <0-240>|port priority in increments of 16
?spanning-tree portfast edge :: trunk|Enable portfast edge on the interface even in trunk mode ; CR
description :: LINE|Up to 200 characters describing this template
load-interval :: <30-600>|Load interval delay in seconds
## flow-exporter
destination Hostname or A.B.C.D vrf :: WORD|VRF name
dscp :: <0-63>|Differentiated services codepoint value
ttl :: <1-255>|TTL value
export-protocol :: ipfix|IPFIX (Version 10) ; netflow-v5|NetFlow Version 5 ; netflow-v9|NetFlow Version 9
?template :: data|Flow data
?option :: application-attributes|Application Attributes Table Option ; application-table|Application Table Option ; exporter-stats|Exporter Statistics Option ; interface-table|Interface SNMP-index-to-name Table Option ; sampler-table|Export Sampler Option ; vrf-table|VRF ID-to-name Table Option
+ :: dscp <0-63> ; ttl <1-255> ; export-protocol {ipfix,netflow-v5,netflow-v9} ; output-features
## flow-monitor
cache :: entries|Number of entries in the cache ; timeout|Configure flow cache timeout parameters ; type|Configure flow cache type
cache timeout :: active|Specify the active flow timeout ; inactive|Specify the inactive flow timeout ; update|Specify the update timeout for a permanent flow cache
cache timeout {active,inactive,update} :: <1-604800>|Timeout value in seconds
?cache entries :: <16-1048576>|Number of entries
?cache type :: immediate|The cache ages every record as soon as it is created ; normal|Flows are aged from the cache normally ; permanent|Flows are never aged from the cache
?statistics :: packet|Packet statistics
## config
+ :: no enable password ; no enable secret ; aaa new-model ; cdp {advertise-v2,run} ; clock calendar-valid ; crypto logging {session,ikev2} ; ip {source-route,cef,domain-lookup} ; ip domain lookup ; ip routing ; ip http {server,secure-server} ; ip scp server enable ; ip arp inspection validate {src-mac,dst-mac,ip} ; ip sla logging traps ; ipv6 {source-route,unicast-routing,cef} ; lldp run ; logging on ; login on-failure log ; login on-success log ; ntp {authenticate,logging,passive,update-calendar} ; service {compress-config,config,dhcp,nagle,pad,password-encryption,password-recovery,pt-vty-logging,sequence-numbers,slave-log,tcp-keepalives-in,tcp-keepalives-out,tcp-small-servers,telnet-zeroidle,udp-small-servers,unsupported-transceiver,counters max age <0-60>} ; service timestamps log uptime ; spanning-tree {backbonefast,uplinkfast} ; spanning-tree loopguard default ; spanning-tree extend system-id ; spanning-tree mode {mst,pvst,rapid-pvst} ; spanning-tree mst configuration ; spanning-tree etherchannel guard misconfig ; spanning-tree logging ; spanning-tree pathcost method {long,short} ; errdisable recovery cause {all,arp-inspection,bpduguard,channel-misconfig,dhcp-rate-limit,link-flap,loopback,psecure-violation,storm-control,udld} ; vtp pruning ; vtp password WORD hidden ; vtp mode client {mst,unknown,vlan} ; ip dhcp snooping information option allow-untrusted ; ip dhcp snooping verify mac-address ; route-map WORD ordering-seq WORD ; port-channel load-balance {dst-ip,dst-mac,dst-mixed-ip-port,dst-port,src-dst-ip,src-dst-mac,src-dst-mixed-ip-port,src-dst-port,src-ip,src-mac,src-mixed-ip-port,src-port} ; hostname WORD ; vlan dot1q tag native ; vlan internal allocation policy {ascending,descending}
aaa group :: server|AAA server group definitions
?aaa group server :: ldap|LDAP server-group definition ; radius|RADIUS server-group definition ; tacacs+|TACACS+ server-group definition
?aaa group server {ldap,radius,tacacs+} :: WORD|Server-group name
?aaa session-id :: common|Use the same Session ID for all sessions ; unique|Use a unique Session ID for each accounting service type
?aaa session-id {common,unique} :: CR
?aaa authentication attempts :: login|Set the maximum number of login attempts
?aaa authentication attempts login :: <1-25>|Max No. attempts
?aaa authentication {banner,fail-message} :: LINE|c message-text c, where 'c' is a delimiting character
?aaa authentication enable :: default|The default authentication list
?aaa authentication enable default :: enable|Use enable password for authentication ; group|Use Server-group ; line|Use line password for authentication ; none|NO authentication
?aaa authentication {login,dot1x} default {local,local-case,enable,line,none,krb5,group ldap,group radius,group tacacs+} :: enable|Use enable password for authentication ; group|Use Server-group ; krb5|Use Kerberos 5 authentication ; line|Use line password for authentication ; local|Use local username authentication ; local-case|Use case-sensitive local username authentication ; none|NO authentication ; CR
?aaa authentication login default {local,local-case,enable,line,none} {local,local-case,enable,line,none} :: CR
?aaa authentication {password-prompt,username-prompt} :: LINE|Text of prompt
?aaa authorization {auth-proxy,network,reverse-access,configuration,cache} :: default|The default authorization list ; WORD|Named authorization list
?aaa authorization commands :: <0-15>|Enable level
?aaa authorization commands <0-15> :: default|The default authorization list ; WORD|Named authorization list
?aaa authorization {config-commands,console} :: CR
?aaa authorization exec default {local,if-authenticated,none,group radius,group tacacs+,krb5-instance} :: group|Use server-group ; if-authenticated|Succeed if user has authenticated ; krb5-instance|Use Kerberos instance privilege maps ; local|Use local database ; none|No authorization (always succeeds) ; CR
?aaa authorization exec default group :: WORD|Server-group name ; ldap|Use list of all LDAP hosts ; radius|Use list of all Radius hosts ; tacacs+|Use list of all Tacacs+ hosts
?aaa authorization exec default {local,if-authenticated,none} {if-authenticated,local,none} :: CR
?aaa accounting :: commands|For exec (shell) commands ; connection|For outbound connections ; dot1x|For dot1x sessions ; exec|For starting an exec (shell) ; network|For network services ; system|For system events ; update|Enable accounting update records
?aaa accounting {exec,network,system,dot1x,connection} :: default|The default accounting list ; WORD|Named Accounting list
?aaa accounting commands :: <0-15>|Enable level
?aaa server :: radius|RADIUS server definitions
?aaa server radius :: dynamic-author|Local server profile for RFC 3576 support
?aaa local :: authentication|Local authentication ; authorization|Local authorization
access-list {<1-99>,<100-199>,<1300-1999>,<2000-2699>} remark :: LINE|Comment up to 100 characters
?access-list <1-99> {deny,permit} {Hostname or A.B.C.D A.B.C.D,Hostname or A.B.C.D,any,host Hostname or A.B.C.D} log :: WORD|User defined cookie (max of 64 char) ; CR
?access-list <100-199> dynamic :: WORD|Name of a Dynamic list
?alias :: configure|Global configuration mode ; exec|Exec mode ; interface|Interface configuration mode
?alias {configure,exec,interface} :: WORD|Alias name
?alias {configure,exec,interface} WORD :: LINE|Alias body
?arp :: A.B.C.D|IP address of ARP entry ; access-list|Named access-list ; vrf|Configure static ARP for a VPN Routing/Forwarding instance
?arp A.B.C.D :: H.H.H|48-bit hardware address of ARP entry
?arp A.B.C.D H.H.H :: arpa|ARP type ARPA
?arp access-list :: WORD|Access-list name
?banner incoming :: LINE|c banner-text c, where 'c' is a delimiting character
?bfd :: map|Configure a BFD map ; slow-timers|Configure the slow rate (echo mode) ; template|BFD template configuration
?bfd slow-timers :: <1000-30000>|value in milliseconds ; CR
?bfd template :: multi-hop|BFD multi-hop template ; single-hop|BFD single hop template
?bfd template {multi-hop,single-hop} :: WORD|Template name
?boot :: bootstrap|Bootstrap image file ; config|Configuration file ; host|Router-specific config file ; network|Network-wide config file ; system|System image file
?boot system :: WORD|System image filename ; bootflash:|Boot from bootflash: ; flash|Boot from flash memory ; ftp|Boot from a server via ftp ; tftp|Boot from a tftp server
cdp holdtime :: <10-255>|Length of time (in sec) that receiver must keep this packet
cdp timer :: <5-254>|Rate at which CDP packets are sent (in sec)
cdp source-interface :: IF
+ :: cdp holdtime <10-255> ; cdp timer <5-254> ; config-register WORD
config-register :: WORD|Config register number
crypto dynamic-map :: WORD|Dynamic crypto map template tag
?crypto dynamic-map WORD :: <1-65535>|Sequence to insert into dynamic-map entry
crypto ikev2 cookie-challenge :: <1-1000>|Maximum number of in-negotiation SAs before cookie challenge
crypto ikev2 dpd :: <10-3600>|DPD R-U-THERE interval
?crypto ikev2 {authorization,name-mangler} :: WORD|Name ; policy|IKEv2 authorization policy
?crypto ikev2 certificate-cache :: <1-2000>|Number of certificates
?crypto ikev2 diagnose :: error|Diagnose error
?crypto ikev2 fragmentation :: mtu|MTU value of IKEv2 packets ; CR
?crypto ikev2 http-url :: cert|Certificate
?crypto ikev2 limit :: max-in-negotiation-sa|Maximum number of SAs in negotiation ; max-sa|Maximum number of IKEv2 SAs
?crypto ikev2 nat :: keepalive|Set NAT keepalive interval
?crypto ikev2 nat keepalive :: <5-3600>|Keepalive interval (secs)
?crypto ikev2 redirect :: client|Accept redirects ; gateway|Redirect to other gateway
?crypto ikev2 window :: <1-20>|Window size
?crypto ikev2 {policy,proposal} default :: CR
?crypto ipsec df-bit :: clear|Clear DF bit for encapsulated tunnels ; copy|Copy DF bit from inner header ; set|Set DF bit in outer header for encapsulated tunnels
?crypto ipsec fragmentation :: after-encryption|Perform fragmentation after encryption ; before-encryption|Perform fragmentation before encryption
?crypto ipsec nat-transparency :: spi-matching|Match inbound SPI to outbound SPI for SA ; udp-encapsulation|Enable UDP encapsulation
?crypto ipsec profile default :: CR
?crypto ipsec security-association :: dummy|Enable transmitting dummy packets ; ecn|Handling of ECN bit ; idle-time|Automatically delete IPSec SAs after a given idle period ; lifetime|security association lifetime ; replay|Set replay checking
?crypto ipsec security-association lifetime :: days|Time-based key duration in days ; kilobytes|Volume-based key duration ; seconds|Time-based key duration
?crypto ipsec security-association lifetime seconds :: <120-2592000>|Security association duration in seconds
?crypto ipsec security-association lifetime kilobytes :: <2560-4294967295>|Security association duration in kilobytes encrypted ; disable|Disable Volume-based Rekey
?crypto ipsec security-association replay :: disable|Disable replay checking ; window-size|Set replay window size.
?crypto ipsec transform-set WORD {esp-aes,esp-aes 128,esp-3des,esp-des,esp-null} {esp-md5-hmac,esp-sha-hmac,esp-sha256-hmac,esp-sha384-hmac,esp-sha512-hmac} :: CR
?crypto ipsec transform-set WORD {esp-3des,esp-des,esp-null} :: esp-md5-hmac|ESP transform using HMAC-MD5 auth ; esp-sha-hmac|ESP transform using HMAC-SHA auth ; esp-sha256-hmac|ESP transform using HMAC-SHA256 auth ; esp-sha384-hmac|ESP transform using HMAC-SHA384 auth ; esp-sha512-hmac|ESP transform using HMAC-SHA512 auth ; CR
?crypto ipsec transform-set WORD esp-gcm :: 128|128 bit keys. ; 192|192 bit keys. ; 256|256 bit keys. ; CR
?crypto ipsec transform-set WORD esp-gcm {128,192,256} :: CR
?crypto ipsec transform-set WORD {esp-md5-hmac,esp-sha-hmac,esp-sha256-hmac,esp-sha384-hmac,esp-sha512-hmac,ah-md5-hmac,ah-sha-hmac,ah-sha256-hmac} :: esp-3des|ESP transform using 3DES(EDE) cipher (168 bits) ; esp-aes|ESP transform using AES cipher ; esp-des|ESP transform using DES cipher (56 bits) ; esp-null|ESP transform w/o cipher ; CR
?crypto isakmp :: aggressive-mode|Disable ISAKMP aggressive mode ; client|Set client configuration policy ; enable|Enable ISAKMP ; identity|Set the identity which ISAKMP will use ; invalid-spi-recovery|Initiate IKE and send Invalid SPI Notify ; keepalive|Set a keepalive interval for use with IOS peers ; key|Set pre-shared key for remote peer ; nat|Set a nat keepalive interval for use with IOS peers ; policy|Set policy for an ISAKMP protection suite ; profile|Define ISAKMP Profiles ; xauth|Set Extended Authentication values
?crypto isakmp policy :: <1-10000>|Priority of protection suite
?crypto isakmp policy <1-10000> :: CR
?crypto isakmp key :: 0|Specifies an UNENCRYPTED password will follow ; 6|Specifies an ENCRYPTED password will follow ; WORD|The UNENCRYPTED (cleartext) user password
?crypto isakmp key WORD :: address|define shared key with IP address ; hostname|define shared key with hostname
?crypto isakmp key WORD address :: A.B.C.D|Peer IP address ; ipv6|define shared key with IPv6 address
?crypto isakmp key WORD address A.B.C.D :: A.B.C.D|Peer IP subnet mask ; no-xauth|Bypasses XAuth for this peer ; CR
?crypto isakmp keepalive :: <10-3600>|Number of seconds between keep alives
?crypto isakmp profile :: WORD|profile name
?crypto isakmp {enable,invalid-spi-recovery} :: CR
?crypto key generate rsa {general-keys,usage-keys,signature,encryption,exportable} :: exportable|Allow the key to be exported ; label|Provide a label ; modulus|Provide number of modulus bits on the command line ; on|create key on specified device. ; redundancy|Allow the key to be synced to high-availability peer ; storage|Store key on specified device ; CR
?crypto key generate rsa {label,general-keys label} :: WORD|RSA keypair label
?crypto key generate rsa {label,general-keys label} WORD :: exportable|Allow the key to be exported ; modulus|Provide number of modulus bits on the command line ; on|create key on specified device. ; storage|Store key on specified device ; CR
?crypto key generate rsa {label,general-keys label} WORD modulus :: <512-4096>|size of the key modulus [512-4096]
?crypto key generate ec :: keysize|specify the key size ; label|Provide a label
?crypto key generate ec keysize :: 256|Specify 256 bits keysize ; 384|Specify 384 bits keysize ; 521|Specify 521 bits keysize
?crypto key generate ec keysize {256,384,521} :: exportable|Allow the key to be exported ; label|Provide a label ; redundancy|Allow the key to be synced to high-availability peer ; CR
?crypto key zeroize ec :: WORD|EC keypair label ; CR
?crypto key pubkey-chain :: rsa|Configure peers' RSA public keys
?crypto logging :: ikev2|ikev2 logging ; session|logging up/down session
?crypto map :: WORD|Crypto map tag ; ipv6|IPv6 crypto map
?crypto map WORD :: <1-65535>|Sequence to insert into crypto map entry ; client|Specify client configuration settings ; isakmp|Specify isakmp configuration settings ; isakmp-profile|Specify isakmp profile to use ; local-address|Interface to use for local address for this crypto map ; redundancy|High availability options for this map
?crypto map WORD <1-65535> :: gdoi|GDOI ; ipsec-isakmp|IPSEC w/ISAKMP ; ipsec-manual|IPSEC w/manual keying ; CR
?crypto map WORD <1-65535> ipsec-isakmp :: dynamic|Enable dynamic crypto map support ; profile|Enable crypto map as a crypto-profile ; CR
?crypto pki :: authenticate|Get the CA certificate ; certificate|Actions on certificates ; enroll|Request a certificate from a CA ; export|Export certificate or PKCS12 file ; import|Import certificate or PKCS12 file ; profile|Define a certificate profile ; server|Enable IOS Certificate server ; token|Configure cryptographic token ; trustpoint|Define a CA trustpoint ; trustpool|Define CA trustpool
?crypto pki {trustpoint,authenticate,enroll} :: WORD|CA Server Name
?dot1x credentials :: WORD|Specify a dot1x credential profile name
?dot1x supplicant :: controlled|Configure controlled ; force-multicast|Force 802.1X supplicant to send multicast packets
enable algorithm-type :: md5|Encode the password using the MD5 algorithm ; scrypt|Encode the password using the SCRYPT hashing algorithm ; sha256|Encode the password using the PBKDF2 hashing algorithm
enable algorithm-type {md5,scrypt,sha256} :: secret|Assign the privileged level secret (MAX of 25 characters)
?enable algorithm-type {md5,scrypt,sha256} secret :: LINE|The UNENCRYPTED (cleartext) 'enable' secret ; level|Set exec level password
?enable password :: 0|Specifies an UNENCRYPTED password will follow ; 6|Specifies an ENCRYPTED password will follow ; 7|Specifies a HIDDEN password will follow ; LINE|The UNENCRYPTED (cleartext) 'enable' password ; level|Set exec level password
?enable secret {0,5,8,9} :: LINE|The 'enable' secret
?enable {secret,password} level :: <1-15>|Level number
?enable {secret,password} level <1-15> :: 0|Specifies an UNENCRYPTED password will follow ; LINE|The UNENCRYPTED (cleartext) password
?errdisable detect :: cause|Enable error disable detection
?errdisable detect cause :: all|Enable error detection on all cases ; arp-inspection|Enable error detection for arp inspection ; bpduguard|Enable error detection on bpdu-guard ; dhcp-rate-limit|Enable error detection on dhcp-rate-limit ; link-flap|Enable error detection on linkstate-flap ; loopback|Enable error detection on loopback
?errdisable flap-setting :: cause|Set error disable flap cause
?event :: manager|Event manager configuration commands
?event manager :: applet|Register an Event Manager applet ; directory|Set Event Manager directory info ; environment|Set an Event Manager global environment variable ; policy|Register an Event Manager policy
?event manager applet :: WORD|Name of the Event Manager applet
?fhrp delay :: minimum|Minimum delay ; reload|Delay after reload
?fhrp version vrrp {v2,v3} :: CR
?ip access-list helper :: egress|Global Helper
?ip access-list log-update :: threshold|Set access-list logging threshold
?ip access-list log-update threshold :: <0-2147483647>|Access-list logging threshold
?ip access-list logging :: hash-generation|Enable syslog hash code generation ; interval|Set access-list logging interval
ip access-list resequence :: <1-99>|Standard IP access-list number ; <100-199>|Extended IP access-list number ; WORD|Access-list name
ip access-list resequence {<1-99>,<100-199>,WORD} :: <1-2147483647>|Starting Sequence Number
ip access-list resequence {<1-99>,<100-199>,WORD} <1-2147483647> :: <1-2147483647>|Step to increment the sequence number
+ :: ip access-list resequence {<1-99>,<100-199>,WORD} <1-2147483647> <1-2147483647>
?ip arp inspection filter :: WORD|ARP access-list name
?ip arp inspection filter WORD :: vlan|Vlans to apply the access-list
?ip arp inspection filter WORD vlan :: WORD|vlan range, example: 1,3-5,7,9-11
?ip arp inspection log-buffer :: entries|Number of entries for log buffer ; logs|Logging rate
?ip arp inspection vlan WORD logging :: acl-match|Logging of packets that match ACLs ; dhcp-bindings|Logging of packet based on DHCP bindings
?ip arp proxy :: disable|Disable proxy ARP on all interfaces
?ip arp gratuitous :: local|Accept only local gratuitous arps ; none|Ignore gratuitous arps
ip as-path :: access-list|Specify an access list number
ip as-path access-list :: <1-500>|AS path access list number
ip as-path access-list <1-500> :: deny|Specify packets to reject ; permit|Specify packets to forward
ip as-path access-list <1-500> {deny,permit} :: LINE|A regular-expression to match BGP AS paths. Use "ctrl-v ?" to enter "?"
?ip cef :: accounting|Enable CEF accounting ; distributed|Distributed Cisco Express Forwarding ; load-sharing|Load sharing ; optimize|Optimizations ; CR
?ip community-list :: <1-99>|Community list number (standard) ; <100-500>|Community list number (expanded) ; expanded|Add an expanded community-list entry ; standard|Add a standard community-list entry
?ip community-list <1-99> :: deny|Specify community to reject ; permit|Specify community to accept
?ip dhcp bootp :: ignore|Configure DHCP server to selectively ignore BOOTP request packets
?ip dhcp conflict :: logging|Enable conflict address logging ; resolution|Conflict resolution
?ip dhcp conflict logging :: CR
?ip dhcp database :: WORD|Database agent URL
?ip dhcp ping :: packets|Specify number of ping packets ; timeout|Specify ping timeout
?ip dhcp ping packets :: <0-10>|Number of ping packets (0 disables ping)
?ip dhcp ping timeout :: <100-10000>|Ping timeout in milliseconds
?ip dhcp relay :: bootp|BOOTP specific configuration ; information|DHCP relay information option
?ip dhcp relay information :: check|Validate relay information in BOOTREPLY ; option|Insert relay information in BOOTREQUEST ; policy|Define reforwarding policy ; trust-all|Received DHCP packets may contain relay info option with zero giaddr
?ip dhcp snooping database :: bootflash:|Database agent URL ; flash:|Database agent URL ; ftp:|Database agent URL ; tftp:|Database agent URL ; timeout|Configure abort timeout interval ; write-delay|Configure delay timer for writes to URL
?ip dhcp snooping information option format :: remote-id|Remote id option 82 format
?ip dhcp snooping verify :: mac-address|DHCP snooping verify mac-address ; no-relay-agent-address|DHCP snooping verify giaddr
?ip dhcp use :: class|Configure DHCP server to use DHCP CLASS during address allocation ; vrf|Use information from client VRF
?ip domain list :: WORD|A domain name ; vrf|Specify VRF
?ip domain {retry,timeout} :: <0-3600>|Value
?ip domain name vrf :: WORD|VRF name
?ip domain-name vrf :: WORD|VRF name
?ip domain lookup :: source-interface|Specify source interface for DNS resolver ; CR
?ip domain-lookup :: source-interface|Specify source interface for DNS resolver ; CR
?ip {domain lookup,domain-lookup} source-interface :: IF
?ip forward-protocol :: nd|Sun's Network Disk protocol ; spanning-tree|Use transparent bridging to flood UDP broadcasts ; udp|Packets to a specific UDP port
?ip forward-protocol nd :: CR
?ip forward-protocol udp :: <0-65535>|Port number ; bootpc|Bootstrap Protocol (BOOTP) client (68) ; bootps|Bootstrap Protocol (BOOTP) server (67) ; domain|Domain Name Service (DNS, 53) ; tftp|Trivial File Transfer Protocol (69) ; time|Time (37) ; CR
?ip ftp :: passive|Connect using passive mode ; password|Specify password for FTP connections ; source-interface|Specify interface for source address in FTP connections ; username|Specify username for FTP connections
?ip ftp username :: WORD|Specify username for FTP connections
?ip ftp password :: 0|Specifies an UNENCRYPTED password will follow ; 7|Specifies a HIDDEN password will follow ; LINE|The UNENCRYPTED (cleartext) ftp password
?ip ftp source-interface :: IF
?ip host :: WORD|Name of host ; vrf|VRF name
?ip host WORD :: A.B.C.D|Host IP address ; <0-65535>|Default telnet port number
?ip host WORD A.B.C.D :: A.B.C.D|Host IP address ; CR
?ip http access-class :: <1-99>|Access list number ; ipv4|Specify IPv4 Access list ; ipv6|Specify IPv6 Access list
?ip http authentication :: aaa|Use AAA access control methods ; enable|Use enable passwords ; local|Use local username and passwords
?ip http authentication {aaa,enable,local} :: CR
?ip http client :: source-interface|Set interface for source address of all HTTP client connections
?ip http client source-interface :: IF
ip http :: secure-port|Secure HTTP (HTTPS) port for listening
?ip http {port,secure-port} :: <0-65535>|HTTP port ; 443|HTTPS port
?ip http max-connections :: <1-49>|maximum number of concurrent http server connections
?ip http path :: WORD|Base path
?ip icmp :: rate-limit|Rate limit icmp messages ; redirect|Set ICMP redirect message type
?ip igmp :: snooping|Global IGMP Snooping enable for IGMP ; profile|IGMP profile
?ip igmp snooping :: querier|IGMP Querier configuration ; vlan|IGMP Snooping enable for VLAN ; CR
?ip local :: policy|Enable policy routing ; pool|IP Local address pool lists
?ip local policy :: route-map|Policy route map
?ip local policy route-map :: WORD|Route map name
?ip local pool :: WORD|Create named local address pool ; default|Create default local address pool
?ip local pool WORD :: A.B.C.D|First IP address of range
?ip local pool WORD A.B.C.D :: A.B.C.D|Last IP address of range ; CR
?ip multicast-routing :: distributed|Distributed multicast switching ; vrf|Select VPN Routing/Forwarding instance ; CR
?ip name-server {A.B.C.D,X:X:X:X::X} :: A.B.C.D|Domain server IP address (maximum of 6) ; X:X:X:X::X|Domain server IPv6 address (maximum of 6) ; CR
?ip name-server {A.B.C.D,X:X:X:X::X} {A.B.C.D,X:X:X:X::X} :: CR
?ip name-server vrf :: WORD|VRF name
?ip nat inside destination :: list|Specify access list describing global addresses
?ip nat inside source route-map :: WORD|Name of route-map
?ip nat inside source route-map WORD :: interface|Specify interface for global address ; pool|Name pool of global addresses
?ip nat inside source route-map WORD interface :: IF
?ip nat inside source route-map WORD {interface <if>,pool WORD} :: overload|Overload an address translation ; oer|Use with vtemplate only. ; CR
?ip nat inside source route-map WORD pool :: WORD|Name pool of global addresses
?ip nat inside source route-map WORD {interface <if>,pool WORD} overload :: CR
?ip nat inside source static A.B.C.D interface :: IF
?ip nat inside source static network :: A.B.C.D|Inside local network address
?ip nat inside source static network A.B.C.D :: A.B.C.D|Inside global network address
?ip nat inside source static network A.B.C.D A.B.C.D :: /nn or A.B.C.D|Network mask
?ip nat inside source static {A.B.C.D A.B.C.D,tcp A.B.C.D <1-65535> A.B.C.D <1-65535>,udp A.B.C.D <1-65535> A.B.C.D <1-65535>} {extendable,no-alias,no-payload} :: CR
?ip nat inside source static {A.B.C.D A.B.C.D,tcp A.B.C.D <1-65535> A.B.C.D <1-65535>,udp A.B.C.D <1-65535> A.B.C.D <1-65535>} {route-map,vrf,redundancy} :: WORD|Name
?ip nat inside source list <1-2699> pool WORD {match-in-vrf,vrf} :: WORD|VRF name ; CR
?ip nat log :: translations|NAT translation logging
?ip nat log translations :: syslog|syslog for NAT translations ; flow-export|NetFlow for NAT translations
?ip nat outside :: source|Source address translation ; CR
?ip nat outside source :: list|Specify access list describing global addresses ; route-map|Specify route-map ; static|Specify static global->local mapping
?ip nat outside source static :: A.B.C.D|Outside global IP address ; network|Subnet translation ; tcp|Transmission Control Protocol ; udp|User Datagram Protocol
?ip nat outside source static A.B.C.D :: A.B.C.D|Outside local IP address
ip nat pool WORD netmask :: A.B.C.D|Network mask
ip nat pool WORD prefix-length :: <1-32>|Prefix length
?ip nat pool WORD A.B.C.D A.B.C.D {netmask A.B.C.D,prefix-length <1-32>} :: type|Specify the pool type ; CR
?ip nat translation {arp-ping-timeout,dns-timeout,finrst-timeout,icmp-timeout,port-timeout,syn-timeout,timeout,udp-timeout} :: <0-536870>|Timeout in seconds ; never|Never timeout
?ip nat translation max-entries {all-host,all-vrf,host,list,vrf} :: <1-2147483647>|Number of entries ; WORD|Name or address
?ip nat translation tcp-timeout never :: CR
ip prefix-list WORD description :: LINE|Up to 80 characters describing this prefix-list
?ip prefix-list WORD {permit,deny} A.B.C.D/nn :: ge|Minimum prefix length to be matched ; le|Maximum prefix length to be matched ; CR
?ip prefix-list WORD {permit,deny} A.B.C.D/nn {ge,le} :: <1-32>|Prefix length
?ip prefix-list WORD {permit,deny} A.B.C.D/nn ge <1-32> :: le|Maximum prefix length to be matched ; CR
?ip prefix-list WORD {permit,deny} A.B.C.D/nn le <1-32> :: ge|Minimum prefix length to be matched ; CR
?ip prefix-list WORD {permit,deny} A.B.C.D/nn ge <1-32> le :: <1-32>|Maximum prefix length
?ip prefix-list sequence-number :: CR
?ip radius :: source-interface|Specify interface for source address in RADIUS packets
?ip radius source-interface :: IF
ip route A.B.C.D A.B.C.D A.B.C.D <1-255> tag :: <1-4294967295>|Tag value
?ip route A.B.C.D A.B.C.D {A.B.C.D,A.B.C.D <1-255>} {multicast,permanent} :: CR
?ip route A.B.C.D A.B.C.D {A.B.C.D tag <1-4294967295>,A.B.C.D <1-255> tag <1-4294967295>,A.B.C.D name WORD,A.B.C.D track <1-1000>} :: <1-255>|Distance metric for this route ; name|Specify name of the next hop ; permanent|permanent route ; tag|Set tag for this route ; track|Install route depending on tracked item ; CR
?ip route A.B.C.D A.B.C.D <if> :: <1-255>|Distance metric for this route ; A.B.C.D|Forwarding router's address ; dhcp|Default gateway obtained from DHCP ; multicast|multicast route ; name|Specify name of the next hop ; permanent|permanent route ; tag|Set tag for this route ; track|Install route depending on tracked item ; CR
?ip route A.B.C.D A.B.C.D <if> A.B.C.D :: <1-255>|Distance metric for this route ; name|Specify name of the next hop ; permanent|permanent route ; tag|Set tag for this route ; track|Install route depending on tracked item ; CR
?ip route A.B.C.D A.B.C.D {<if>,<if> A.B.C.D} <1-255> :: name|Specify name of the next hop ; permanent|permanent route ; tag|Set tag for this route ; track|Install route depending on tracked item ; CR
?ip route A.B.C.D A.B.C.D dhcp :: <1-255>|Distance metric for this route ; CR
?ip route vrf :: WORD|VPN Routing/Forwarding instance name
?ip route vrf WORD :: A.B.C.D|Destination prefix
?ip route static bfd <if> :: A.B.C.D|Next hop IP address
?ip route static bfd A.B.C.D :: A.B.C.D|BFD source IP address ; CR
?ip scp :: server|Server configuration
ip scp server :: enable|Enable SCP server
?ip sla {enable,restart} :: <1-2147483647>|Entry Number ; reaction-alerts|Enable IP SLAs reaction alerts
?ip sla {reaction-configuration,reaction-trigger,reset} :: <1-2147483647>|Entry Number
?ip sla responder :: tcp-connect|Setup tcp-connect responder ; udp-echo|Setup udp-echo responder ; CR
?ip sla schedule <1-2147483647> ageout :: <0-2073600>|ageout value
?ip sla schedule <1-2147483647> {recurring,start-time pending,start-time hh:mm} :: ageout|How long to keep this Entry when inactive ; life|Length of time to execute in seconds ; recurring|Probe to be scheduled automatically every day ; start-time|When to start this entry ; CR
?ip sla schedule <1-2147483647> start-time {after,random} :: hh:mm:ss|Start after this amount of time from now
ip ssh authentication-retries :: <0-5>|Number of authentication retries
?ip ssh dh :: min|Minimum allowed DH key size
?ip ssh dh min :: size|Minimum allowed DH key size
?ip ssh dh min size :: 1024|Diffie Group 1 1024-bit key ; 2048|Diffie Group 14 2048-bit key ; 4096|Diffie Group 16 4096-bit key
?ip ssh dscp :: <0-63>|DSCP value
?ip ssh logging :: events|Log SSH connection event
ip ssh maxstartups :: <2-128>|Maximum concurrent sessions allowed
ip ssh port :: <2000-10000>|Starting (or only) Port number to listen on
?ip ssh port <2000-10000> :: <2001-10000>|Ending Port number to listen on ; rotary|Rotary group number
?ip ssh pubkey-chain :: CR
?ip ssh rsa :: keypair-name|RSA keypair-name to be used for SSH
ip ssh rsa keypair-name :: WORD|RSA keypair name to be used
?ip ssh server :: algorithm|Algorithm for SSH server ; certificate|Certificate for SSH server
?ip ssh server algorithm :: authentication|Authentication algorithm ; encryption|Encryption algorithm ; hostkey|Host key algorithm ; kex|Key Exchange DH algorithm ; mac|MAC algorithm ; publickey|Publickey Algorithm
ip ssh source-interface :: IF
?ip ssh stricthostkeycheck :: CR
ip ssh time-out :: <1-120>|SSH time-out interval (secs)
+ :: ip ssh authentication-retries <0-5> ; ip ssh maxstartups <2-128> ; ip ssh rsa keypair-name WORD ; ip ssh time-out <1-120> ; ip ssh logging events ; ip ssh version <1-2>
?ip tcp :: adjust-mss|Adjust the mss of transit packets ; mss|TCP initial maximum segment size ; path-mtu-discovery|Enable path-MTU discovery on new TCP connections ; selective-ack|Enable TCP selective-ACK ; synwait-time|Set time to wait on new TCP connections ; timestamp|Enable TCP timestamp option ; window-size|TCP window size
?ip tftp blocksize :: <512-8192>|Blocksize
?ip tftp min-timeout :: <1-10>|Timeout in seconds
?ip vrf :: WORD|VPN Routing/Forwarding instance name
?ipv6 access-list log-update :: threshold|Set access-list logging threshold
?ipv6 dhcp database :: WORD|Database agent URL
?ipv6 dhcp ping :: packets|Specify number of ping packets
?ipv6 general-prefix :: WORD|IPv6 general prefix name
?ipv6 general-prefix WORD :: X:X:X:X::X/<0-128>|IPv6 prefix ; 6to4|Generate prefix based on interface's IPv4 address
ipv6 hop-limit :: <1-255>|Hop limit value
+ :: ipv6 hop-limit <1-255>
?ipv6 host :: WORD|Name of host
?ipv6 host WORD :: X:X:X:X::X|Host IPv6 address ; <0-65535>|Default telnet port number
?ipv6 icmp :: error-interval|Interval between ICMP error messages
?ipv6 local :: policy|Enable policy routing ; pool|Configure local prefix pool
?ipv6 multicast-routing :: vrf|VPN Routing/Forwarding instance ; CR
?ipv6 nd {cache,dad,reachable-time} :: <0-3600000>|Value ; expire|Expire time ; time|Time
?ipv6 neighbor :: X:X:X:X::X|IPv6 address ; binding|IPv6 address of binding entry
?ipv6 neighbor X:X:X:X::X :: IF
?ipv6 prefix-list :: WORD|Name of a prefix list ; sequence-number|Include/exclude sequence numbers in NVGEN
?ipv6 prefix-list WORD :: deny|Specify packets to reject ; description|Prefix-list specific description ; permit|Specify packets to forward ; seq|sequence number of an entry
?ipv6 prefix-list WORD {permit,deny} :: X:X:X:X::X/<0-128>|IPv6 prefix <network>/<length>
?ipv6 prefix-list WORD {permit,deny} X:X:X:X::X/<0-128> :: ge|Minimum prefix length to be matched ; le|Maximum prefix length to be matched ; CR
ipv6 router eigrp :: <1-65535>|Autonomous system number
?ipv6 router rip :: WORD|User selected string identifying this process
?ipv6 route X:X:X:X::X/<0-128> X:X:X:X::X {multicast,permanent,unicast} :: CR
?ipv6 route X:X:X:X::X/<0-128> X:X:X:X::X name :: WORD|Name for this route
?ipv6 route X:X:X:X::X/<0-128> X:X:X:X::X tag :: <1-4294967295>|Tag value
?ipv6 route X:X:X:X::X/<0-128> X:X:X:X::X track :: <1-1000>|tracked object number
?ipv6 route X:X:X:X::X/<0-128> <if> :: <1-254>|Administrative distance ; X:X:X:X::X|IPv6 address of next-hop ; multicast|Route only usable by multicast ; name|Specify name of the next hop ; nexthop-vrf|Nexthop IPv6 VRF ; permanent|Permanent route ; tag|Tag value ; track|Install route depending on tracked item ; unicast|Route only usable by unicast ; CR
?ipv6 route X:X:X:X::X/<0-128> <if> X:X:X:X::X :: <1-254>|Administrative distance ; multicast|Route only usable by multicast ; name|Specify name of the next hop ; permanent|Permanent route ; tag|Tag value ; track|Install route depending on tracked item ; unicast|Route only usable by unicast ; CR
?ipv6 route X:X:X:X::X/<0-128> {X:X:X:X::X <1-254>,<if> <1-254>,<if> X:X:X:X::X <1-254>} :: multicast|Route only usable by multicast ; name|Specify name of the next hop ; permanent|Permanent route ; tag|Tag value ; track|Install route depending on tracked item ; CR
?ipv6 route vrf :: WORD|VPN Routing/Forwarding instance name
?key config-key :: password-encrypt|password encryption key
?license :: accept|Accept license ; boot|License Boot config commands ; smart|Smart licensing commands ; udi|Universal Device Identifier
?line aux :: <0-0>|First Line number
lldp holdtime :: <0-65535>|Length of time (in sec) that receiver must keep this packet
lldp reinit :: <2-5>|Delay (in secs) for LLDP initialization on any interface
lldp timer :: <5-65534>|Rate at which LLDP packets are sent (in sec)
+ :: lldp holdtime <0-65535> ; lldp reinit <2-5> ; lldp timer <5-65534>
?logging {buffered,console,monitor,trap,buffered <4096-2147483647>} {alerts,critical,debugging,emergencies,errors,informational,notifications,warnings} :: CR
?logging {buffered,console,monitor} discriminator :: WORD|Discriminator name
?logging discriminator :: WORD|String for message discriminator
?logging facility :: auth|Authorization system ; cron|Cron/at facility ; daemon|System daemons ; kern|Kernel ; local0|Local use ; local1|Local use ; local2|Local use ; local3|Local use ; local4|Local use ; local5|Local use ; local6|Local use ; local7|Local use ; lpr|Line printer system ; mail|Mail system ; news|USENET news ; syslog|Syslog itself ; user|User process ; uucp|Unix-to-Unix copy system
?logging facility {auth,cron,daemon,kern,local0,local1,local2,local3,local4,local5,local6,local7,lpr,mail,news,syslog,user,uucp} :: CR
?logging event :: link-status|Globally enable link UPDOWN message ; spanning-tree|Globally enable spanning-tree event message ; trunk-status|Globally enable trunk status message
?logging host Hostname or A.B.C.D transport :: tcp|Transport Control Protocol ; tls|Transport Layer Security ; udp|User Datagram Protocol
?logging host Hostname or A.B.C.D transport {tcp,udp} :: port|Specify the TCP/UDP port number ; CR
?logging host Hostname or A.B.C.D transport {tcp,udp} port :: <1-65535>|Port number
?logging host Hostname or A.B.C.D vrf :: WORD|VRF name
?logging host ipv6 :: X:X:X:X::X|IPv6 address of the logging host
?logging origin-id :: hostname|Use origin hostname as ID ; ip|Use origin IP address as ID ; ipv6|Use origin IPv6 address as ID ; string|Define a unique text string as ID
?logging rate-limit :: <1-10000>|Messages per second ; all|Rate limit all messages, including debug messages ; console|Rate limit only console messages
?logging userinfo :: CR
login delay :: <1-10>|Delay time in seconds
login quiet-mode :: access-class|Access control list
login quiet-mode access-class :: <1-199>|Access list number ; <1300-2699>|Expanded access list number ; WORD|Access-list name
+ :: login delay <1-10> ; login quiet-mode access-class {<1-199>,<1300-2699>,WORD}
login {on-failure,on-success} every :: <1-65535>|Number of attempts
?mac :: access-list|Named access-list ; address-table|Configure the MAC address table
?mac access-list :: extended|Extended Access List
?mac access-list extended :: WORD|Access-list name
?mac address-table :: aging-time|Set MAC address table entry maximum age ; learning|Enable MAC table learning on VLAN ; notification|Enable/Disable MAC Notification on the switch ; static|static keyword
?mac address-table aging-time :: <0-0>|Enter 0 to disable aging ; <10-1000000>|Aging time in seconds
?mac address-table static :: H.H.H|48 bit mac address
?mac address-table static H.H.H :: vlan|VLAN keyword
?mac address-table static H.H.H vlan :: <1-4094>|VLAN id of mac address table
?mac address-table static H.H.H vlan <1-4094> :: drop|drop frames ; interface|interface
?monitor capture :: WORD|Name of the capture
?monitor session <1-66> {destination,source} remote :: vlan|Remote SPAN VLAN
?monitor session <1-66> {destination,source} remote vlan :: <2-4094>|Remote SPAN VLAN ID
?monitor session <1-66> filter :: ip|Specify IP Access control rules ; ipv6|Specify IPv6 Access control rules ; mac|Specify MAC Access control rules ; vlan|SPAN filter VLAN
?monitor session <1-66> type :: capture|Capture ; erspan-destination|ERSPAN Destination Session ; erspan-source|ERSPAN Source Session
ntp access-group :: ipv4|ipv4 access lists ; ipv6|ipv6 access lists ; peer|Provide full access ; query-only|Allow only control queries ; serve|Provide server and query access ; serve-only|Provide only server access
?ntp access-group {peer,query-only,serve,serve-only} :: <1-99>|Standard IP access list ; <1300-1999>|Standard IP access list (expanded range) ; WORD|Named access list
?ntp allow :: mode|Allow NTP mode
ntp authentication-key <1-4294967295> {cmac-aes-128,hmac-sha1,hmac-sha2-256,sha1} :: WORD|Authentication key
?ntp authentication-key <1-4294967295> {cmac-aes-128,hmac-sha1,hmac-sha2-256,sha1} WORD :: <0-4294967295>|Authentication key encryption type ; CR
?ntp max-associations :: <0-4294967295>|Number of associations
?ntp orphan :: <1-16>|Orphan stratum
?ntp {peer,server} vrf :: WORD|VPN Routing/Forwarding Information
?ntp {peer,server} ip :: Hostname or A.B.C.D|IP address of peer
?ntp {peer,server} ipv6 :: X:X:X:X::X|IPv6 address of peer
?ntp {peer,server} Hostname or A.B.C.D source <if> :: burst|Send a burst when peer is reachable ; iburst|Send a burst when peer is unreachable ; key|Configure peer authentication key ; maxpoll|Maximum poll interval ; minpoll|Minimum poll interval ; prefer|Prefer this peer when possible ; version|Configure NTP version ; CR
?parser :: config|Configuration ; view|View Commands
?parser view :: WORD|View Name
?port-channel auto :: CR
?port-channel load-balance extended :: dst-ip|Dest IP ; dst-mac|Dest MAC ; dst-port|Dest TCP/UDP Port ; src-ip|Source IP ; src-mac|Source MAC ; src-port|Source TCP/UDP Port ; CR
?privilege exec {all,reset} :: level|Set privilege level of command ; LINE|Initial keywords of the command to modify
?privilege configure :: all|All suboption will be set to the same level ; level|Set privilege level of command ; reset|Reset privilege level of command
?privilege configure level :: <0-15>|Privilege level
?privilege configure level <0-15> :: LINE|Initial keywords of the command to modify
?router {isis,iso-igrp} :: WORD|ISO routing area tag ; CR
?router lisp :: <0-15>|Locator ID Separation Protocol instance ; CR
?router {mobile,odr,rip} :: CR
router ospfv3 :: <1-65535>|Process ID
?router ospf <1-65535> :: vrf|VPN Routing/Forwarding Instance ; CR
?router ospf <1-65535> vrf :: WORD|VPN Routing/Forwarding Instance (VRF) name
?sdm :: prefer|Specify the SDM template
?service prompt :: config|Show a prompt in configuration mode
?snmp-server {chassis-id,contact,location} :: LINE|Text for this information
?snmp-server community WORD {ro,rw} :: <1-99>|Std IP accesslist allowing access with this community string ; <1300-1999>|Expanded IP accesslist allowing access with this community string ; WORD|Access-list name ; ipv6|Specify IPv6 Named Access-List ; CR
?snmp-server community WORD {ro,rw} {<1-99>,<1300-1999>,WORD} :: CR
?snmp-server community WORD view :: WORD|MIB view to which this community has access
?snmp-server community WORD view WORD :: <1-99>|Std IP accesslist allowing access with this community string ; ro|Read-only access with this community string ; rw|Read-write access with this community string ; CR
?snmp-server community WORD ipv6 :: WORD|IPv6 Named Access-List
?snmp-server enable :: informs|Enable SNMP Informs ; traps|Enable SNMP Traps
?snmp-server enable traps :: bgp|Enable BGP traps ; config|Enable SNMP config traps ; cpu|Allow cpu related traps ; eigrp|Enable EIGRP traps ; entity|Enable SNMP entity traps ; envmon|Enable SNMP environmental monitor traps ; hsrp|Enable SNMP HSRP traps ; ipsla|Enable SNMP IP SLAs traps ; ospf|Enable OSPF traps ; port-security|Enable SNMP port security traps ; snmp|Enable SNMP traps ; stpx|Enable SNMP STPX MIB traps ; syslog|Enable SNMP syslog traps ; tty|Enable TCP connection traps ; vlancreate|Enable SNMP VLAN created traps ; vlandelete|Enable SNMP VLAN deleted traps ; vtp|Enable SNMP VTP traps ; CR
?snmp-server engineID :: local|Local SNMP agent ; remote|Remote SNMP agent
?snmp-server group WORD {v1,v2c,v3 priv,v3 auth,v3 noauth} :: access|specify an access-list associated with this group ; context|specify a context to associate these views for the group ; match|context name match criteria ; notify|specify a notify view for the group ; read|specify a read view for the group ; write|specify a write view for the group ; CR
?snmp-server group WORD {v1,v2c,v3 priv,v3 auth,v3 noauth} {read,write,notify,context} :: WORD|Name
?snmp-server group WORD {v1,v2c,v3 priv,v3 auth,v3 noauth} {read WORD,write WORD,notify WORD} :: access|specify an access-list associated with this group ; notify|specify a notify view for the group ; write|specify a write view for the group ; CR
?snmp-server group WORD {v1,v2c,v3 priv,v3 auth,v3 noauth} access :: <1-99>|Standard IP Access-list allowing access with this group ; WORD|Access-list name ; ipv6|Specify IPv6 Named Access-List
?snmp-server host :: WORD|IP/IPV6 address of SNMP notification host ; http://|HTTP address of XML notification host
?snmp-server host WORD :: WORD|SNMPv1/v2c community string or SNMPv3 user name ; informs|Send Inform messages to this host ; traps|Send Trap messages to this host ; version|SNMP version to use for notification messages ; vrf|VPN Routing instance for this host
?snmp-server host WORD version :: 1|Use SNMPv1 ; 2c|Use SNMPv2c ; 3|Use SNMPv3
?snmp-server host WORD version {1,2c} :: WORD|SNMPv1/v2c community string or SNMPv3 user name
?snmp-server host WORD version 3 :: auth|Use the SNMPv3 authNoPriv Security Level ; noauth|Use the SNMPv3 noAuthNoPriv Security Level ; priv|Use the SNMPv3 authPriv Security Level
?snmp-server host WORD version 3 {auth,noauth,priv} :: WORD|SNMPv3 user name
?snmp-server host WORD {WORD,version 1 WORD,version 2c WORD,version 3 auth WORD,version 3 noauth WORD,version 3 priv WORD} :: CR
?snmp-server ifindex :: persist|Persist interface indices
?snmp-server trap-source :: IF
?snmp-server user WORD WORD {v1,v2c,v3 access} :: <1-99>|Standard IP Access-list ; WORD|Access-list name ; access|specify an access-list associated with this group ; CR
?snmp-server user WORD WORD v3 auth sha WORD priv {3des,des} :: WORD|privacy password for user
?snmp-server view :: WORD|Name of the view
?snmp-server view WORD :: WORD|MIB view family name
?snmp-server view WORD WORD :: excluded|MIB family is excluded from the view ; included|MIB family is included in the view
?snmp-server view WORD WORD {excluded,included} :: CR
?spanning-tree mst WORD root :: primary|Configure this switch as primary root for this spanning tree ; secondary|Configure switch as secondary root
?spanning-tree {mst,vlan} WORD root {primary,secondary} :: diameter|Network diameter of this spanning tree ; CR
spanning-tree mst forward-time :: <4-30>|Number of seconds for the forward delay timer
spanning-tree mst hello-time :: <1-10>|Number of seconds between generation of config BPDUs
spanning-tree mst max-age :: <6-40>|Maximum number of seconds the information in a BPDU is valid
spanning-tree mst max-hops :: <1-255>|Maximum number of hops a BPDU is valid
spanning-tree vlan WORD forward-time :: <4-30>|Number of seconds for the forward delay timer
spanning-tree vlan WORD hello-time :: <1-10>|Number of seconds between generation of config BPDUs
spanning-tree vlan WORD max-age :: <6-40>|Maximum number of seconds the information in a BPDU is valid
+ :: spanning-tree mst {forward-time <4-30>,hello-time <1-10>,max-age <6-40>,max-hops <1-255>} ; spanning-tree vlan WORD {forward-time <4-30>,hello-time <1-10>,max-age <6-40>}
spanning-tree pathcost :: method|Method to calculate default port path cost
spanning-tree pathcost method :: long|Use 32 bit based values for default port path costs ; short|Use 16 bit based values for default port path costs
?spanning-tree portfast {bpdufilter,bpduguard,edge bpdufilter,edge bpduguard} :: default|Enable by default on all portfast ports
?spanning-tree portfast {bpdufilter default,bpduguard default,edge bpdufilter default,edge bpduguard default,default,edge default,normal default,network default} :: CR
?spanning-tree portfast {network,normal} :: default|Enable by default on all ports
spanning-tree extend :: system-id|Extend system-id into priority portion of the bridge id (PVST & Rapid PVST only)
spanning-tree etherchannel :: guard|Configure guard features for etherchannel
spanning-tree etherchannel guard :: misconfig|Enable guard to protect against etherchannel misconfiguration
?track <1-1000> ip route :: A.B.C.D|IP prefix <network>/<length>, e.g., 35.0.0.0/8 ; A.B.C.D/nn|IP prefix <network>/<length>, e.g., 35.0.0.0/8
?track <1-1000> ip route A.B.C.D :: A.B.C.D|Network mask
?track <1-1000> ip route {A.B.C.D A.B.C.D,A.B.C.D/nn} :: metric|Track metric threshold ; reachability|Track reachability
?track <1-1000> ip route {A.B.C.D A.B.C.D,A.B.C.D/nn} reachability :: CR
?track <1-1000> ip sla <1-2147483647> {state,reachability} :: CR
?track <1-1000> list :: boolean|Boolean operation ; threshold|Threshold
?track <1-1000> list boolean :: and|Boolean and ; or|Boolean or
?track <1-1000> interface <if> :: ip|IP protocol ; ipv6|IPv6 protocol ; line-protocol|Track interface line-protocol
?track <1-1000> interface <if> line-protocol :: CR
?track <1-1000> interface <if> ip :: routing|Track ip routing
?track timer :: application|Polling interval for application ; interface|Polling interval for interface ; ip|Polling interval for IP ; list|Polling interval for list
?udld recovery :: interval|Recovery interval ; CR
username WORD algorithm-type :: md5|Encode the password using the MD5 algorithm ; scrypt|Encode the password using the SCRYPT hashing algorithm ; sha256|Encode the password using the PBKDF2 hashing algorithm
username WORD algorithm-type {md5,scrypt,sha256} :: secret|Specify the secret for the user
username WORD {privilege <0-15>,common-criteria-policy WORD,} algorithm-type {md5,scrypt,sha256} secret :: LINE|The UNENCRYPTED (cleartext) user secret
username WORD privilege <0-15> algorithm-type :: md5|Encode the password using the MD5 algorithm ; scrypt|Encode the password using the SCRYPT hashing algorithm ; sha256|Encode the password using the PBKDF2 hashing algorithm
username WORD privilege <0-15> algorithm-type {md5,scrypt,sha256} :: secret|Specify the secret for the user
username WORD password {0,7} :: LINE|The user password
?username WORD secret {0,5,8,9} :: LINE|The user secret
?username WORD {access-class,privilege <0-15> access-class} :: <1-199>|Access-class number ; <1300-2699>|Expanded Access-class number
?username WORD {autocommand,privilege <0-15> autocommand} :: LINE|Command to be automatically issued after the user logs in
?username WORD {nopassword,noescape,nohangup,nocallback-verify,privilege <0-15> nopassword} :: CR
?username WORD {view,privilege <0-15> view} :: WORD|View Name
?username WORD user-maxlinks :: <1-255>|Maximum number of inbound links allowed for this user
?username WORD one-time :: password|Specify the password for the user ; secret|Specify the secret for the user
?username WORD common-criteria-policy WORD privilege :: <0-15>|User privilege level
?username WORD common-criteria-policy WORD privilege <0-15> :: password|Specify the password for the user ; secret|Specify the secret for the user
?vlan access-map :: WORD|Vlan access map tag
?vlan access-map WORD :: <0-65535>|Sequence to insert to/delete from existing vlan access-map entry ; CR
?vlan configuration :: WORD|vlan id list
?vlan dot1q :: tag|tag parameters
?vlan dot1q tag :: native|tag native vlan
?vlan filter :: WORD|VLAN map name
?vlan filter WORD :: vlan-list|VLANs to apply filter to
?vlan filter WORD vlan-list :: WORD|VLAN id list ; all|Add this filter to all VLANs
?vlan group :: WORD|VLAN group name
?vlan internal :: allocation|Internal VLAN allocation
?vlan internal allocation :: policy|Internal VLAN allocation policy
?vlan internal allocation policy :: ascending|Allocate internal VLAN in ascending order ; descending|Allocate internal VLAN in descending order
?vtp file :: WORD|The ascii name of the VTP database file
?vtp interface :: WORD|The name of the interface providing the VTP ID
?vtp password WORD :: hidden|Set the VTP password hidden option ; secret|Specify the vtp password in encrypted form ; CR
?vtp version <1-3> :: CR
?flow record :: WORD|Name of the flow record
?zone-pair security WORD source {WORD,default,self} :: destination|Destination zone
?zone-pair security WORD source {WORD,default,self} destination :: WORD|Name of destination zone ; default|Class map default ; self|Self zone
?zone-pair security WORD source {WORD,default,self} destination {WORD,default,self} :: CR
## exec
+ :: configure terminal ; disable ; logout ; disconnect ; copy running-config startup-config
?enable :: <0-15>|Enable level ; view|Set into the existing view ; CR
?clock :: read-calendar|Read the hardware calendar into the clock ; set|Set the time and date ; update-calendar|Update the hardware calendar from the clock
?clock set :: hh:mm:ss|Current Time
?clock set hh:mm:ss :: <1-31>|Day of the month ; MONTH|Month of the year
?clock set hh:mm:ss <1-31> :: MONTH|Month of the year
?clock set hh:mm:ss MONTH :: <1-31>|Day of the month
?clock set hh:mm:ss {<1-31> MONTH,MONTH <1-31>} :: <1993-2035>|Year
?clock {read-calendar,update-calendar} :: CR
?configure {memory,network,overwrite-network} :: CR
?ping vrf :: WORD|Select VPN Routing/Forwarding instance
?ping vrf WORD :: WORD|Ping destination address or hostname ; ip|IP echo ; ipv6|IPv6 echo
?ping vrf WORD WORD => ping WORD
?ping ipv6 :: WORD|Ping destination address or hostname ; CR
?ping ipv6 WORD :: data|specify data pattern ; repeat|specify repeat count ; size|specify datagram size ; source|specify source address or name ; timeout|specify timeout interval ; verbose|verbose output ; CR
?ping WORD data :: <0-65535>|specify data pattern
?ping WORD tos :: <0-255>|type of service value
?ping WORD dscp :: <0-63>|Differentiated services codepoint value ; default|Match packets with default dscp (000000) ; ef|Match packets with EF dscp (101110)
?traceroute {ip,ipv6} :: WORD|Trace route to destination address or hostname ; CR
?traceroute vrf :: WORD|Select VPN Routing/Forwarding instance
?traceroute vrf WORD :: WORD|Trace route to destination address or hostname
?traceroute WORD port :: <0-65535>|Port number
?traceroute WORD probe :: <1-65535>|Probe count
?traceroute WORD timeout :: <0-3600>|Timeout in seconds
?traceroute WORD ttl :: <0-255>|Minimum Time to Live
?{telnet,ssh} :: WORD|IP address or hostname of a remote system
?ssh :: -c|Select encryption algorithm ; -l|Log in using this user name ; -m|Select HMAC algorithm ; -o|Specify options ; -p|Connect to this port ; -v|Specify SSH Protocol Version ; -vrf|Specify vrf name ; WORD|IP address or hostname of a remote system
?ssh -l :: WORD|Login name
?ssh -l WORD :: -c|Select encryption algorithm ; -p|Connect to this port ; -v|Specify SSH Protocol Version ; WORD|IP address or hostname of a remote system
?telnet WORD :: <0-65535>|Port number ; /source-interface|Specify source interface ; CR
?terminal :: default|Set a command to its defaults ; editing|Enable command line editing ; exec-timeout|Set the EXEC timeout ; history|Enable and control the command history function ; length|Set number of lines on a screen ; monitor|Copy debug output to the current terminal line ; no|Negate a command or set its defaults ; width|Set width of the display terminal
?terminal {length,width} :: <0-512>|Number (0 for no pausing)
?terminal monitor :: CR
?terminal no :: monitor|Copy debug output to the current terminal line ; editing|Enable command line editing
?{debug,undebug} all :: CR
?{debug,undebug} {arp,lacp,bfd} :: CR
?{debug,undebug} ip :: bgp|BGP information ; dhcp|Dynamic Host Configuration Protocol ; eigrp|Debug IPv4 EIGRP ; icmp|ICMP transactions ; nat|NAT events ; nhrp|NHRP protocol ; ospf|OSPF information ; packet|General IP debugging and IPSO security transactions ; routing|Routing table events ; ssh|Incoming ssh connections
?{debug,undebug} ip ospf :: adj|OSPF adjacency ; events|OSPF events ; hello|OSPF hello ; packet|OSPF packets ; spf|OSPF spf
?{debug,undebug} crypto :: engine|Crypto Engine Debug ; ikev2|IKEv2 debugging ; ipsec|IPSEC processing ; isakmp|ISAKMP Key Management ; pki|PKI Client ; routing|IPSEC Route Events
?{debug,undebug} eigrp :: fsm|EIGRP Dual Finite State Machine events/actions ; neighbors|EIGRP neighbors ; nsf|EIGRP Non-Stop Forwarding events/actions ; packets|EIGRP packets ; transmit|EIGRP transmission events
?{debug,undebug} standby :: errors|HSRP errors ; events|HSRP events ; packets|HSRP packets ; terse|Display limited range of HSRP errors, events and packets ; CR
?dir :: /all|List all files ; /recursive|List files recursively ; bootflash:|Directory or file name ; flash:|Directory or file name ; nvram:|Directory or file name ; CR
?more :: bootflash:|File to display ; flash:|File to display ; nvram:|File to display ; system:|File to display ; tftp:|File to display
?show aaa user :: <0-4294967295>|Unique ID ; all|show all users
?show archive :: config|Archive configuration information ; log|Archive log ; CR
?show bgp ipv6 :: multicast|Address Family modifier ; unicast|Address Family modifier
?show cdp entry :: *|all CDP neighbor entries ; WORD|Name of CDP neighbor entry
?show crypto key pubkey-chain :: rsa|RSA public keys
?show crypto isakmp :: key|Show ISAKMP preshared keys ; peers|Show ISAKMP peer structures ; policy|Show ISAKMP protection suite policy ; profile|Show ISAKMP profiles ; sa|Show ISAKMP Security Associations
?show crypto pki :: certificates|Show certificates ; counters|Show PKI Counters ; crls|Show Certificate Revocation Lists ; server|Show Certificate Server ; trustpoints|Show trustpoints
?show dhcp :: lease|Show DHCP Addresses leased from a server ; server|Show DHCP Servers we know about
?show interfaces status module :: <1-9>|Module number
?show ip dhcp server :: statistics|Miscellaneous server statistics
?show ip http :: client|Show HTTP client information ; server|HTTP server information
?show ip http server :: all|HTTP server all information ; connection|HTTP server connection information ; statistics|HTTP server statistics information ; status|HTTP server status information
?show ip ospf database adv-router :: A.B.C.D|Advertising Router link states
?show ip route vrf :: WORD|VPN Routing/Forwarding instance name ; *|Display all VRFs
?show ip eigrp vrf :: WORD|VPN Routing/Forwarding instance name ; *|All VPN Routing/Forwarding instances
?show ipv6 dhcp :: binding|IPv6 DHCP binding information ; interface|IPv6 DHCP information for interface ; pool|IPv6 DHCP pools ; statistics|IPv6 DHCP statistics ; CR
?show ipv6 eigrp :: events|Events logged ; interfaces|interfaces ; neighbors|Neighbors ; topology|Select Topology ; traffic|Traffic Statistics
?show ipv6 ospf :: <1-65535>|Process ID number ; border-routers|Border and Boundary Router Information ; database|Database summary ; interface|Interface information ; neighbor|Neighbor list ; CR
?show lldp entry :: *|All LLDP neighbor entries ; WORD|Name of LLDP neighbor entry
?show mac address-table address :: H.H.H|48 bit mac address
?show mac address-table vlan :: <1-4094>|VLAN Id
?show pagp :: <1-128>|Channel group number ; counters|Traffic information ; internal|Internal information ; neighbor|Neighbor information
?show radius :: server-group|Display radius server group information ; statistics|Display global statistics
?show running-config {partition,view} :: WORD|Name
?show spanning-tree {interface,mst interface} :: IF
?show vlan id :: WORD|ISL VLAN IDs 1-4094
?show ip arp inspection :: interfaces|Interface status ; log|DAI log buffer ; statistics|Packet statistics ; vlan|Selected vlan range ; CR
?show vlan name :: WORD|A VLAN name
?show bfd neighbors interface :: IF
?show flow :: exporter|Flow Exporter information ; interface|Flow monitor interface information ; monitor|Flow Monitor information ; record|Flow Record information
?show zone :: security|Security zone
?show template {interface,service} :: binding|Show interfaces to which template is bound ; source|Show template source
?show platform :: hardware|Show platform hardware information ; resources|Show platform resources ; software|Show platform software information ; CR
?{rename,verify,mkdir,rmdir,cd} :: WORD|File or directory name ; bootflash:|File or directory name ; flash:|File or directory name
?copy {tftp:,ftp:,scp:,http:,https:,flash:,nvram:,system:} :: bootflash:|Copy to bootflash: file system ; flash:|Copy to flash: file system ; ftp:|Copy to ftp: file system ; null:|Copy to null: file system ; nvram:|Copy to nvram: file system ; running-config|Update (merge with) current system configuration ; scp:|Copy to scp: file system ; startup-config|Copy to startup configuration ; tftp:|Copy to tftp: file system
?copy {running-config,startup-config,tftp:,ftp:,scp:,http:,https:,flash:} {bootflash:,flash:,ftp:,nvram:,scp:,tftp:,running-config,startup-config} :: CR
?clear {ip route vrf,ip dhcp binding vrf,ip dhcp conflict vrf,ip eigrp vrf,ip nat translation vrf,arp-cache vrf,crypto sa vrf} :: WORD|VPN Routing/Forwarding instance name
?clear crypto sa map :: WORD|Crypto map name
?clear ip bgp {*,all,external,<1-4294967295>,A.B.C.D} {soft in,soft out,in prefix-filter} :: CR
?clear ip bgp peer-group :: WORD|BGP peer-group name
?write {network,terminal} :: CR
## config
 :: file|Adjust file system parameters
file :: prompt|Prompt level
file prompt :: alert|Prompt only for destructive file operations ; noisy|Confirm all file operation parameters ; quiet|Seldom prompt for file operations ; CR
file prompt {alert,noisy,quiet} :: CR
ip icmp rate-limit :: unreachable|Rate limit unreachable messages
ip icmp rate-limit unreachable :: <1-4294967295>|Once per milliseconds ; DF|code 4, fragmentation needed and DF set ; log|log ICMP unreachables exceeding rate limit ; CR
?ip icmp rate-limit unreachable <1-4294967295> :: log|log ICMP unreachables exceeding rate limit ; CR
mac address-table notification :: change|Enable/Disable MAC Notification feature on the switch ; mac-move|Enable Mac Move Notification ; threshold|Configure L2 Fib occupancy threshold monitoring
mac address-table notification mac-move :: CR
?mac address-table notification threshold :: interval|Interval between the MAC Threshold Notification traps ; limit|Number of table entries(in %) for mac threshold trap ; CR
?mac address-table notification change :: history-size|Number of MAC notifications to be stored ; interval|Interval between the MAC notifications ; CR
crypto ipsec security-association replay :: disable|Disable replay checking ; window-size|Set replay window size.
crypto ipsec security-association replay window-size :: 1024|Window size of 1024 ; 128|Window size of 128 ; 256|Window size of 256 ; 512|Window size of 512 ; 64|Window size of 64 (default)
parameter-map :: type|type of parameter-map
parameter-map type :: inspect|inspect type parameter-map ; inspect-global|inspect-global type parameter-map ; inspect-vrf|inspect-vrf type parameter-map ; inspect-zone|inspect-zone type parameter-map
parameter-map type inspect :: WORD|parameter-map name ; default|System default parameter-map
ip ssh server algorithm encryption :: aes128-ctr|AES128 CTR mode ; aes192-ctr|AES192 CTR mode ; aes256-ctr|AES256 CTR mode ; aes128-gcm|AES128 GCM mode ; aes256-gcm|AES256 GCM mode ; aes128-gcm@openssh.com|AES128 GCM mode ; aes256-gcm@openssh.com|AES256 GCM mode ; aes128-cbc|AES128 CBC mode ; aes192-cbc|AES192 CBC mode ; aes256-cbc|AES256 CBC mode ; 3des-cbc|3DES CBC mode
ip ssh server algorithm encryption {aes128-ctr,aes192-ctr,aes256-ctr,aes128-gcm,aes256-gcm,aes128-gcm@openssh.com,aes256-gcm@openssh.com,aes128-cbc,aes192-cbc,aes256-cbc,3des-cbc} => ip ssh server algorithm encryption aes256-ctr
ip ssh server algorithm encryption aes256-ctr :: aes128-ctr|AES128 CTR mode ; aes192-ctr|AES192 CTR mode ; aes256-ctr|AES256 CTR mode ; aes128-gcm|AES128 GCM mode ; aes256-gcm|AES256 GCM mode ; aes128-gcm@openssh.com|AES128 GCM mode ; aes256-gcm@openssh.com|AES256 GCM mode ; aes128-cbc|AES128 CBC mode ; aes192-cbc|AES192 CBC mode ; aes256-cbc|AES256 CBC mode ; 3des-cbc|3DES CBC mode ; CR
ip ssh server algorithm encryption aes256-ctr {aes128-ctr,aes192-ctr,aes256-ctr,aes128-gcm,aes256-gcm,aes128-gcm@openssh.com,aes256-gcm@openssh.com,aes128-cbc,aes192-cbc,aes256-cbc,3des-cbc} => ip ssh server algorithm encryption aes256-ctr
ip ssh server algorithm mac :: hmac-sha2-256|HMAC-SHA2-256 ; hmac-sha2-512|HMAC-SHA2-512 ; hmac-sha2-256-etm@openssh.com|HMAC-SHA2-256-ETM ; hmac-sha2-512-etm@openssh.com|HMAC-SHA2-512-ETM ; hmac-sha1|HMAC-SHA1 ; hmac-sha1-96|HMAC-SHA1-96
ip ssh server algorithm mac {hmac-sha2-256,hmac-sha2-512,hmac-sha2-256-etm@openssh.com,hmac-sha2-512-etm@openssh.com,hmac-sha1,hmac-sha1-96} => ip ssh server algorithm mac hmac-sha2-256
ip ssh server algorithm mac hmac-sha2-256 :: hmac-sha2-256|HMAC-SHA2-256 ; hmac-sha2-512|HMAC-SHA2-512 ; hmac-sha2-256-etm@openssh.com|HMAC-SHA2-256-ETM ; hmac-sha2-512-etm@openssh.com|HMAC-SHA2-512-ETM ; hmac-sha1|HMAC-SHA1 ; hmac-sha1-96|HMAC-SHA1-96 ; CR
ip ssh server algorithm mac hmac-sha2-256 {hmac-sha2-256,hmac-sha2-512,hmac-sha2-256-etm@openssh.com,hmac-sha2-512-etm@openssh.com,hmac-sha1,hmac-sha1-96} => ip ssh server algorithm mac hmac-sha2-256
snmp-server enable traps snmp :: authentication|Enable authentication trap ; coldstart|Enable coldStart trap ; linkdown|Enable linkDown trap ; linkup|Enable linkUp trap ; warmstart|Enable warmStart trap ; CR
snmp-server enable traps snmp {authentication,coldstart,linkdown,linkup,warmstart} => snmp-server enable traps snmp
logging :: count|Count every log message and timestamp last occurrence
+ :: logging count
logging rate-limit :: <1-10000>|Messages per second ; all|(0-7) all messages ; console|(0-7) console messages
logging rate-limit {all,console} :: <1-10000>|Messages per second
logging rate-limit {<1-10000>,all <1-10000>,console <1-10000>} :: except|Messages of this severity or higher ; CR
logging rate-limit {<1-10000>,all <1-10000>,console <1-10000>} except :: <0-7>|Logging severity level ; alerts|Immediate action needed ; critical|Critical conditions ; debugging|Debugging messages ; emergencies|System is unusable ; errors|Error conditions ; informational|Informational messages ; notifications|Normal but significant conditions ; warnings|Warning conditions
ip http access-class :: <1-99>|Access list number ; ipv4|IPv4 access-class ; ipv6|IPv6 access-class
ip http access-class ipv4 :: <1-99>|Access list number ; WORD|Access list name
ip http access-class ipv6 :: WORD|IPv6 access list name
+ :: aaa authorization network {default,WORD} {group WORD,group radius,group tacacs+,local} ; aaa accounting dot1x {default,WORD} {start-stop,stop-only} group {WORD,radius,tacacs+} ; aaa accounting dot1x default none
aaa authorization network {default,WORD} :: group|Use server-group. ; local|Use local database. ; none|No authorization (always succeeds).
aaa authorization network {default,WORD} group :: WORD|Server-group name ; radius|Use list of all Radius hosts. ; tacacs+|Use list of all Tacacs+ hosts.
aaa accounting dot1x {default,WORD} :: none|No accounting. ; start-stop|Record start and stop without waiting ; stop-only|Record stop when service terminates.
aaa accounting dot1x {default,WORD} {start-stop,stop-only} :: group|Use Server-group
aaa accounting dot1x {default,WORD} {start-stop,stop-only} group :: WORD|Server-group name ; radius|Use list of all Radius hosts. ; tacacs+|Use list of all Tacacs+ hosts.
ip nat inside source list <1-2699> {interface <if>,pool WORD} vrf :: WORD|VPN Routing/Forwarding instance name
ip nat inside source list <1-2699> {interface <if>,pool WORD} vrf WORD :: match-in-vrf|match incoming vrf ; overload|Overload an address translation ; CR
ip :: bgp-community|format for BGP community ; pim|PIM global commands ; multicast-routing|Enable IP multicast forwarding
 :: object-group|Configure object groups ; netconf-yang|Configure NETCONF YANG ; restconf|Configure RESTCONF ; security|Infra Security CLIs ; radius-server|Modify RADIUS query parameters ; control-plane|Configure control plane services ; parser|Configure parser ; event|Event related configuration commands ; parameter-map|parameter map
?ip multicast-routing :: distributed|Distributed multicast switching ; vrf|Select VPN Routing/Forwarding instance ; CR
?ip bgp-community :: new-format|select aa:nn format for BGP community
+ :: ip bgp-community new-format ; netconf-yang ; netconf-yang feature candidate-datastore ; restconf ; ip multicast-routing ; ip multicast-routing distributed ; ntp logging ; ntp update-calendar ; ip sla responder ; ip sla logging traps ; control-plane ; service sequence-numbers ; service tcp-keepalives-in ; service tcp-keepalives-out ; service pad ; logging count ; ip http authentication local ; mac address-table notification mac-move ; spanning-tree pathcost method {long,short}
object-group :: network|network group ; service|service group ; security|Security group ; fqdn|FQDN group
object-group {network,service,security,fqdn} :: WORD|object-group name
ip pim :: accept-register|Registers accept filter ; accept-rp|RP accept filter ; autorp|Configure AutoRP global operations ; bsr-candidate|Candidate bootstrap router (candidate BSR) ; register-source|Source address for PIM Register ; rp-address|PIM RP-address (Rendezvous Point) ; rp-candidate|To be a PIMv2 RP candidate ; send-rp-announce|Auto-RP send RP announcement ; send-rp-discovery|Auto-RP send RP discovery message (as RP-mapping agent) ; spt-threshold|Source-tree switching threshold ; ssm|Configure Source Specific Multicast ; vrf|Select VPN Routing/Forwarding instance ; bidir-enable|Enable Bidir-PIM ; dm-fallback|Fallback group mode is Dense ; log-neighbor-changes|Log PIM neighbor up/down and DR changes ; maximum|PIM memory limits ; register-rate-limit|Rate limit for PIM data registers ; rp-announce-filter|Auto-RP announce message filter ; sparse|This command is specific to PIM-Sparse Mode
?ip pim {accept-register,accept-rp,autorp,bidir-enable,dm-fallback,log-neighbor-changes,maximum,register-rate-limit,register-source,rp-announce-filter,send-rp-announce,send-rp-discovery,sparse,spt-threshold,vrf} :: CR
ip pim rp-address :: A.B.C.D|IP address of Rendezvous-point for group
?ip pim rp-address A.B.C.D :: <1-99>|Access-list reference for group ; <1300-1999>|Access-list reference for group (expanded range) ; WORD|IP Named Standard Access list ; override|Overrides dynamically learnt RP mappings ; CR
ip pim {bsr-candidate,rp-candidate} :: IF
?ip pim bsr-candidate <if> :: <0-32>|Hash Mask length for RP selection ; CR
?ip pim bsr-candidate <if> <0-32> :: <0-255>|Priority value for candidate bootstrap router ; CR
?ip pim rp-candidate <if> :: group-list|group-list ; interval|RP candidate advertisement interval ; priority|RP candidate priority ; CR
ip pim ssm :: default|Use 232/8 group range for SSM ; range|ACL for group range to be used for SSM
ip pim ssm range :: <1-99>|Access list number ; WORD|IP named access list
+ :: ip pim ssm default
security :: passwords|Password security CLIs ; authentication|Authentication security CLIs
security passwords :: min-length|Minimum length of passwords
security passwords min-length :: <0-16>|Minimum length of all user/enable passwords
radius-server :: attribute|Customize selected radius attributes ; dead-criteria|Set the criteria used to decide when a radius server is marked dead ; deadtime|Time to stop using a server that doesn't respond ; host|Specify a RADIUS server ; key|encryption key shared with the radius servers ; load-balance|Radius load-balancing options ; retransmit|Specify the number of retries to active server ; timeout|Time to wait for a RADIUS server to reply ; vsa|Vendor specific attribute configuration
radius-server dead-criteria :: time|The time during which no properly formed response must be received from the RADIUS server ; tries|The number of times the router must fail to receive a response from the radius server to mark it as dead
radius-server dead-criteria time :: <1-120>|Time in seconds during which no response must be received from the RADIUS server to mark it as dead
?radius-server dead-criteria time <1-120> :: tries|The number of times the router must fail to receive a response from the radius server to mark it as dead ; CR
radius-server dead-criteria {tries,time <1-120> tries} :: <1-100>|Number of transmits to radius server without responses before marking server as dead
?radius-server dead-criteria tries <1-100> :: time|The time during which no properly formed response must be received from the RADIUS server ; CR
radius-server deadtime :: <1-1440>|Length of time, in minutes, for which a RADIUS server is skipped over by transaction requests
## if
ip pim dr-priority :: <0-4294967294>|DR priority, preference given to larger value
ip pim query-interval :: <1-65535>|Query interval in seconds or milliseconds
ip pim query-interval <1-65535> :: msec|Query interval in milliseconds ; CR
ip igmp access-group :: <1-199>|IGMP group access list ; <1300-2699>|IGMP group access list (expanded range) ; WORD|IGMP group named access list
ip igmp access-group {<1-199>,<1300-2699>,WORD} :: CR
+ :: authentication event {no-response,fail,server dead,server alive} action authorize vlan <1-4094> ; authentication event server {dead,alive} action reinitialize ; authentication event fail action next-method ; authentication event fail retry <0-5> action {next-method,authorize vlan <1-4094>}
authentication event no-response :: action|Required action for event
authentication event fail :: action|Required action for event ; retry|Number of times to retry failed authentications
authentication event server :: alive|Configure AAA server alive actions ; dead|Configure AAA server dead actions
authentication event server {dead,alive} :: action|Required action for event
authentication event {no-response,fail,server dead,server alive} action :: authorize|Authorize the port
authentication event {no-response,fail,server dead,server alive} action authorize :: vlan|Configure Authorization Vlan
authentication event server {dead,alive} action :: reinitialize|Reinitialize all client(s)
 :: if-state|Interface state ; qos|Quality of Service ; mab|MAC Authentication Bypass Interface Config Commands
if-state :: nhrp|enable NHRP control of interface state
+ :: if-state nhrp ; qos pre-classify ; mab ; mab eap ; ip nbar protocol-discovery ; tunnel path-mtu-discovery ; authentication periodic
qos :: pre-classify|Enable QOS classification before packets are tunnel encapsulated
ipv6 nd router-preference :: high|High default router preference ; low|Low default router preference ; medium|Medium default router preference
## line
 :: ipv6|IPv6 options
ipv6 :: access-class|Filter connections based on an IPv6 access list
?ipv6 access-class :: WORD|Access-list name
?ipv6 access-class WORD :: in|Filter incoming connections ; out|Filter outgoing connections
+ :: ipv6 access-class WORD {in,out}
## cmap
match {dscp,ip dscp} {af11,af12,af13,af21,af22,af23,af31,af32,af33,af41,af42,af43,cs1,cs2,cs3,cs4,cs5,cs6,cs7,default,ef,<0-63>} => match dscp ef
match dscp ef {af11,af12,af13,af21,af22,af23,af31,af32,af33,af41,af42,af43,cs1,cs2,cs3,cs4,cs5,cs6,cs7,default,ef,<0-63>} => match dscp ef
?match protocol :: bittorrent|bittorrent ; dns|Domain Name Server ; ftp|File Transfer Protocol ; h323|H323 Protocol ; http|World Wide Web traffic ; https|Secure HTTP ; icmp|ICMP ; imap|Internet Message Access Protocol ; imaps|Secure IMAP ; netflix|Netflix ; ntp|Network Time Protocol ; pop3|Post Office Protocol ; rtp|Real Time Protocol ; secure-http|Secured HTTP ; sip|Session Initiation Protocol ; smtp|Simple Mail Transfer Protocol ; ssh|Secured Shell ; tcp|TCP ; telnet|Telnet ; tftp|Trivial File Transfer Protocol ; udp|UDP ; youtube|YouTube
?match protocol {bittorrent,netflix,secure-http,youtube,imaps,icmp,smtp,ssh,http,https,dns} :: CR
## track
 :: object|object to be tracked
object :: <1-1000>|Tracked object
?object <1-1000> :: not|boolean NOT of an object ; weight|weighting for object ; CR
## ext-nacl
?{permit,deny} object-group WORD {any,object-group WORD} {any,object-group WORD} :: log|Log matches against this entry ; CR
## service-group
 :: description|Object-group description ; group-object|Nested object-group ; tcp|Transmission Control Protocol ; udp|User Datagram Protocol ; tcp-udp|TCP or UDP protocol ; icmp|Internet Control Message Protocol ; ip|Any Internet Protocol ; esp|Encapsulation Security Payload ; gre|Cisco's GRE tunneling ; ospf|OSPF routing protocol ; eigrp|Cisco's EIGRP routing protocol
description :: LINE|Object-group description
group-object :: WORD|Nested object-group name
{tcp,udp,tcp-udp} :: eq|Match only packets on a given port number ; gt|Match only packets with a greater port number ; lt|Match only packets with a lower port number ; range|Match only packets in the range of port numbers ; source|Source port ; CR
?{tcp,udp,tcp-udp} {eq,gt,lt} :: <0-65535>|Port number ; bgp|Border Gateway Protocol (179) ; domain|Domain Name Service (53) ; ftp|File Transfer Protocol (21) ; ftp-data|FTP data connections (20) ; ntp|Network Time Protocol (123) ; pop3|Post Office Protocol v3 (110) ; smtp|Simple Mail Transport Protocol (25) ; syslog|Syslog (514) ; telnet|Telnet (23) ; tftp|Trivial File Transfer Protocol (69) ; www|World Wide Web (HTTP, 80)
?{tcp,udp,tcp-udp} {eq,gt,lt} {telnet,ftp,www,domain,smtp,<0-65535>} :: CR
+ :: icmp ; ip ; esp ; gre ; ospf ; eigrp
## network-group
host Hostname or A.B.C.D :: CR
A.B.C.D {A.B.C.D,/nn} :: CR
range A.B.C.D A.B.C.D :: CR
group-object WORD :: CR
 :: description|Object-group description ; group-object|Nested object-group ; host|Host address of the group members ; range|Match only addresses in the range ; any|Any host
description :: LINE|Object-group description
group-object :: WORD|Nested object-group name
host :: Hostname or A.B.C.D|Host address
range :: A.B.C.D|Range start address
range A.B.C.D :: A.B.C.D|Range end address
 :: A.B.C.D|Network address of the group members
A.B.C.D :: A.B.C.D|Network mask ; /nn|Network mask length
+ :: any
## profile
 :: alert|Turn on/off alert ; audit-trail|Turn on/off audit trail ; icmp|Config timeout values for icmp ; max-incomplete|Specify maximum number of incomplete connections before clamping ; one-minute|Specify one-minute-sample watermarks for clamping ; sessions|Maximum number of sessions ; tcp|Config timeout values for tcp connections ; udp|Config timeout values for udp flows
?alert :: on|Turn on alert ; off|Turn off alert
audit-trail :: on|Turn on audit trail ; off|Turn off audit trail
+ :: audit-trail {on,off} ; alert {on,off}
sessions :: maximum|Maximum number of sessions allowed ; packet|packet rate
sessions maximum :: <1-2147483647>|Maximum number of sessions
max-incomplete :: high|Specify high-watermark for clamping ; low|Specify low-watermark for clamping
max-incomplete {high,low} :: <1-4294967295>|Number of half-open connections
one-minute :: high|Specify high-watermark for clamping ; low|Specify low-watermark for clamping
one-minute {high,low} :: <1-4294967295>|Number of half-open connections
{udp,icmp} :: idle-time|Specify idle timeout
tcp :: finwait-time|Specify timeout for TCP connections after a FIN ; idle-time|Specify idle timeout for established TCP connections ; max-incomplete|Specify max half-open connection per host ; synwait-time|Specify timeout for TCP connections after a SYN and no further data
{tcp,udp,icmp} idle-time :: <1-2147483>|Timeout in seconds
tcp {finwait-time,synwait-time} :: <1-2147483>|Timeout in seconds
## applet
 :: action|Add or modify an action statement ; correlate|Build Applet correlation criteria ; default|Set a command to its defaults ; description|Add or modify an applet description ; event|Add or modify event information ; no|Negate a command or set its defaults ; trigger|Enter applet trigger configuration submode
?action :: WORD|Label
?action WORD :: cli|Execute a CLI command ; comment|add comment ; counter|Modify a counter value ; exit|Exit from applet run ; force-switchover|Force a software switchover ; if|if conditional ; mail|Send an e-mail ; puts|print data to active tty ; regexp|regular expression match ; reload|Reload system ; set|Set a variable ; snmp-trap|Send an SNMP trap ; syslog|Log a syslog message ; wait|Wait for a specified amount of time
?action WORD cli :: command|cli command
?action WORD cli command :: LINE|cli command
?action WORD syslog :: facility|Facility string ; msg|syslog message ; priority|priority of syslog message
?action WORD syslog priority :: alerts|Immediate action needed ; critical|Critical conditions ; debugging|Debugging messages ; emergencies|System is unusable ; errors|Error conditions ; informational|Informational messages ; notifications|Normal but significant conditions ; warnings|Warning conditions
?action WORD syslog priority {alerts,critical,debugging,emergencies,errors,informational,notifications,warnings} :: facility|Facility string ; msg|syslog message
?action WORD syslog {msg,priority alerts msg,priority critical msg,priority debugging msg,priority emergencies msg,priority errors msg,priority informational msg,priority notifications msg,priority warnings msg} :: LINE|syslog message
description :: LINE|description
?event :: application|Application specific event ; cli|CLI event ; config|Configuration policy event ; counter|Counter event ; interface|Interface event ; ioswdsysmon|IOS WDSysMon event ; ipsla|IPSLA Event ; nhrp|NHRP Event ; none|Manually run policy event ; oir|OIR event ; routing|Routing event ; snmp|SNMP event ; syslog|Syslog event ; tag|event tag identifier ; timer|Timer event ; track|Tracking object event
event track :: <1-1000>|Tracked object number
event track <1-1000> :: maxrun|Maximum runtime of policy ; ratelimit|Event occurrence ratelimit ; state|Tracked object state ; CR
event track <1-1000> state :: any|Any state ; down|Down state ; up|Up state
?event track <1-1000> state {any,down,up} :: maxrun|Maximum runtime of policy ; ratelimit|Event occurrence ratelimit ; CR
?event syslog :: occurs|Number of occurrences before raising event ; pattern|Syslog message pattern match ; period|Occurrence period ; priority|Priority of syslog messages to be screened ; severity-critical|critical conditions
?event syslog pattern :: LINE|Syslog message pattern match (quoted string)
event timer :: absolute|Absolute timer event ; countdown|Countdown timer event ; cron|Cron timer event ; watchdog|Watchdog timer event
event timer cron :: cron-entry|cron-entry fields (quoted string) ; name|Timer name
event timer cron name :: WORD|Timer name
event timer cron name WORD :: cron-entry|cron-entry fields (quoted string)
?event timer cron {cron-entry,name WORD cron-entry} :: LINE|cron-entry fields (quoted string)
?event timer {countdown,watchdog} :: name|Timer name ; time|Time value
?event none :: maxrun|Maximum runtime of policy ; sync|Run synchronously ; CR
trigger :: delay|Set the delay before the event is triggered ; occurs|Set number of occurrences ; period|Set the period ; CR
## ip-sla-tcp,ip-sla-jitter
 :: frequency|Frequency of an operation ; history|History and Distribution Data ; owner|Owner of Entry ; tag|User defined tag ; threshold|Operation threshold in milliseconds ; timeout|Timeout of an operation ; tos|Type Of Service ; vrf|Configure IP SLAs for a VPN Routing/Forwarding instance
+ :: frequency <1-604800> ; threshold <0-60000> ; timeout <0-604800000>
history :: buckets-kept|Maximum number of history buckets to collect ; filter|Add operation to History when... ; lives-kept|Maximum number of history lives to collect
owner :: WORD|Owner of Entry
tag :: WORD|User defined tag
tos :: <0-255>|Type of Service Value
vrf :: WORD|vrf name
frequency :: <1-604800>|Frequency in seconds (default 60)
threshold :: <0-60000>|Millisecond threshold value
timeout :: <0-604800000>|Timeout in milliseconds
## cp
 :: service-policy|Configure QOS Service Policy
?service-policy :: input|Assign policy-map to the input of an interface ; output|Assign policy-map to the output of an interface ; type|type of the policy-map
service-policy {input,output} :: WORD|policy-map name
## view
 :: commands|Configure commands for a view ; default|Set a command to its defaults ; no|Negate a command or set its defaults ; secret|Set a secret for the current view
secret :: 0|Specifies an UNENCRYPTED secret will follow ; 5|Specifies a MD5 HASHED secret will follow ; 9|Specifies a SCRYPT HASHED secret will follow ; LINE|The UNENCRYPTED (cleartext) view secret string
?commands :: configure|Global configuration mode ; exec|Exec mode ; interface|Interface configuration mode ; line|Line configuration mode ; router|Router configuration mode
?commands {exec,configure,interface,line,router} :: exclude|Exclude the command from the view ; include|Add command to the view ; include-exclusive|Include in this view but exclude from others
?commands {exec,configure,interface,line,router} {exclude,include,include-exclusive} :: all|wild card support ; LINE|Keywords of the command
?commands {exec,configure,interface,line,router} {exclude,include,include-exclusive} all :: LINE|Keywords of the command
default :: commands|Configure commands for a view ; secret|Set a secret for the current view
## archive-log-cfg
 :: hidekeys|suppress output (e.g. passwords) when displaying logged commands ; logging|Modify config logging parameters ; notify|Send logged commands to target applications ; record|What to record in config logger
+ :: logging enable ; logging persistent ; logging persistent auto ; hidekeys ; notify syslog ; notify syslog contenttype {plaintext,xml} ; record rc
logging :: enable|Enable the config logger ; persistent|Save config log to persistent storage ; size|Maximum number of logged commands
logging size :: <1-1000>|Maximum number of logged commands
notify :: syslog|Send a copy of logged commands to the syslog
## mon-erspan-src
 :: description|Description for this session ; destination|SPAN destination ; filter|SPAN filter ; header-type|ERSPAN header-type ; no|Negate a command or set its defaults ; shutdown|Shutdown this session ; source|SPAN source
+ :: no shutdown ; shutdown ; destination ; header-type 3
description :: LINE|Description for this session
source :: interface|SPAN source interface ; vlan|SPAN source VLAN
source interface :: IF
?source interface <if> :: ,|Specify another range of interfaces ; -|Specify a range of interfaces ; both|Monitor received and transmitted traffic ; rx|Monitor received traffic only ; tx|Monitor transmitted traffic only ; CR
?source vlan :: <1-4094>|SPAN source VLAN
## mon-erspan-src-dst
 :: erspan-id|Specify ERSPAN session number ; ip|Specify IP properties ; mtu|Specify mtu size in ERSPAN datagram ; origin|Configure source properties ; vrf|Specify VRF used
erspan-id :: <1-1023>|ERSPAN ID
ip :: address|destination IP address ; dscp|IP DSCP ; prec|IP precedence ; ttl|IP TTL
ip address :: A.B.C.D|destination IP address
ip {dscp,prec} :: <0-63>|value
ip ttl :: <1-255>|TTL value
mtu :: <64-9180>|Maximum truncation size
origin :: ip|IP properties
origin ip :: address|Source IP address
origin ip address :: A.B.C.D|Source IP address
?origin ip address A.B.C.D :: force|Change the address for all sessions ; CR
vrf :: WORD|VRF name
## sg-radius
 :: deadtime|Specify time in minutes to ignore an unresponsive server ; ip|Internet Protocol config commands ; load-balance|Server group load-balancing options ; server|Specify a RADIUS server ; server-private|Define a private RADIUS server (per group)
server :: name|Name of radius server
server name :: WORD|Name of radius server
server-private :: Hostname or A.B.C.D|IP address of RADIUS server
deadtime :: <0-1440>|Server deadtime in minutes
ip :: radius|RADIUS client ; vrf|VRF parameters
ip radius :: source-interface|Specify interface for source address in RADIUS packets
ip radius source-interface :: IF
load-balance :: method|Method by which the next host will be picked
## locsvr-da-radius
 :: auth-type|Specify the server authorization type ; client|Specify a RADIUS client ; ignore|Override behavior to ignore certain parameters ; port|Specify port on which local radius server listens ; server-key|Encryption key shared with the radius clients
?client :: Hostname or A.B.C.D|IP address of RADIUS client
?client Hostname or A.B.C.D :: server-key|Shared secret ; vrf|VPN Routing/Forwarding instance ; CR
?client Hostname or A.B.C.D server-key :: 0|Specifies an UNENCRYPTED key will follow ; 7|Specifies HIDDEN key will follow ; LINE|The UNENCRYPTED (cleartext) shared secret
auth-type :: all|Matches when all attributes match ; any|Matches when all sent attributes match ; session-key|Matches with session key attribute only
ignore :: server-key|Ignore the server key ; session-key|Ignore the session key
port :: <0-65535>|Port on which local radius server listens
server-key :: 0|Specifies an UNENCRYPTED key will follow ; 7|Specifies HIDDEN key will follow ; LINE|The UNENCRYPTED (cleartext) shared secret
## dhcp-config
utilization :: mark|Configure address utilization parameters
utilization mark :: high|Configure high utilization mark level ; low|Configure low utilization mark level
utilization mark {high,low} :: <1-100>|Percentage of address pool size
?utilization mark {high,low} <1-100> :: log|Enable logging of utilization mark ; CR
## exec
?show dot1x :: all|Show 802.1x status for all interfaces ; interface|Interface information to display
?show dot1x all :: details|Dot1x information details ; statistics|Dot1x statistics ; summary|Dot1x summary ; CR
show :: event|Embedded event related commands ; object-group|List object groups ; vrf|VPN Routing/Forwarding instance information ; zone|Zone information ; zone-pair|Zone-pair information ; snmp|snmp statistics ; archive|Archive functions ; track|Tracking information ; dot1x|Dot1x information ; access-session|Access session show commands ; authentication|Auth Manager ; dmvpn|DMVPN info
show ip :: pim|PIM information ; igmp|IGMP information ; mroute|IP multicast routing table ; nhrp|NHRP information
show mac address-table :: aging-time|aging-time keyword
show spanning-tree :: pathcost|Show Spanning pathcost options
show ip sla :: configuration|IP SLAs Configuration ; statistics|IP SLAs Statistics ; summary|IP SLAs Statistics Summary
show zone :: security|Security zone
?show ip pim :: all-vrfs|All VRFs ; bsr-router|Bootstrap router (v2) ; interface|PIM interface information ; neighbor|PIM neighbor information ; rp|PIM Rendezvous Point (RP) information ; rp-hash|RP to be chosen based on group selected ; tunnel|Register tunnels ; vrf|Select VPN Routing/Forwarding instance
?show ip pim rp :: mapping|Show group-to-RP mappings ; A.B.C.D|IP name or group address ; CR
?show ip pim {neighbor,interface,rp mapping,bsr-router} :: CR
?show ip igmp :: groups|IGMP group membership information ; interface|IGMP interface information ; membership|IGMP membership information for forwarding ; snooping|IGMP snooping info on Catalyst VLANs ; ssm-mapping|IGMP SSM mapping information ; vrf|Select VPN Routing/Forwarding instance
?show ip igmp interface :: IF ; CR
?show ip igmp {groups,interface <if>} :: CR
?show ip mroute :: A.B.C.D|Source or group IP name or address ; active|Active multicast sources ; count|Route and packet count data ; summary|Provide abbreviated display ; vrf|Select VPN Routing/Forwarding instance ; CR
?show event :: manager|Event Manager information
?show event manager :: history|Event Manager history information ; policy|Event Manager policy information ; statistics|Event Manager statistics information ; version|Event Manager version information
?show event manager policy :: active|Event Manager active policies ; available|Event Manager available policies ; pending|Event Manager pending policies ; registered|Event Manager registered policies
?show event manager policy registered :: CR
?show event manager history :: events|Event Manager history of events ; traps|Event Manager history of traps
?show event manager history events :: CR
?show object-group :: name|Show object-group by name ; WORD|Object-group name ; CR
?show object-group {name,name WORD,WORD} :: CR
?show archive :: config|Archived configurations ; log|Archive log ; CR
?show archive log :: config|Show logged configuration commands
?show archive log config :: all|Display all logged commands ; statistics|Display statistics for the config logger ; user|Display log for a user
?show archive log config all :: CR
?show snmp :: community|show snmp communities ; engineID|show local and remote SNMP engine IDs ; group|show SNMPv3 groups ; host|show snmp hosts ; location|show snmp location ; user|show SNMPv3 users ; view|show snmp views ; CR
?show snmp {group,host,location,user,view,community} :: CR
?show mac address-table aging-time :: vlan|VLAN keyword ; CR
?show spanning-tree pathcost :: method|Show default spanning tree pathcost method
?show spanning-tree pathcost method :: CR
?show ip sla configuration :: <1-2147483647>|Entry Number ; CR
?show ip sla configuration <1-2147483647> :: CR
?show monitor session :: <1-66>|SPAN session number ; all|Show all SPAN sessions ; local|Show only Local SPAN sessions
?show zone security :: WORD|name of the zone ; CR
?show vrf :: WORD|VPN Routing/Forwarding instance name ; brief|Brief VPN Routing/Forwarding instance information ; detail|Detailed VPN Routing/Forwarding instance information ; CR
?show vrf detail :: WORD|VPN Routing/Forwarding instance name ; CR`;
{const H=window.IOSHELP,E=IF.split('\n').map(l=>l.split('|')),raz=(p,a=[])=>{const m=/\{([^{}]*)\}/.exec(p);return m?m[1].split(',').flatMap(x=>raz(p.slice(0,m.index)+x+p.slice(m.index+m[0].length),[...a,x])):[[p.replace(/ +/g,' ').trim(),a]]};let K=[];
 const dod=(T,p,L,odp)=>{if(T['>'+p])return;const je=T[p],C=T[p]=je||[];if(!je&&odp)T['?'+p]=1;L.forEach(r=>{if(!C.some(x=>x[0]===r[0]))C.push(r)})};
 DOP.split('\n').forEach(l=>{if(l.startsWith('## ')){K=l.slice(3).split(',').map(k=>H[k]);return}
   const odp=l[0]==='?',t=odp?l.slice(1):l,i=t.indexOf(' => '),j=t.indexOf(' :: ');
   if(i>0){raz(t.slice(0,i)).forEach(([p,a])=>K.forEach(T=>{if(!T[p])T['>'+p]=t.slice(i+4).replace('$1',a[0])}));return}
   const D=t.slice(j+4).split(' ; ');if(t.startsWith('+ ::')){D.flatMap(x=>raz(x)).forEach(([p])=>K.forEach(T=>dod(T,p,[['<cr>','<cr>']])));return}
   const L=D.flatMap(x=>x==='IF'?E:x==='CR'?[['<cr>','<cr>']]:[x.split('|')]);raz(t.slice(0,j)).forEach(([p])=>K.forEach(T=>dod(T,p,L,odp)))});
 // ukaz, ki se konča z vrednostjo in nima popisanega nadaljevanja, je končan; show na koncu sprejme še »|«
 const VEC=/^(ip sla schedule|clock |aaa |crypto map|neighbor |topology |access-list <[27]00)/,PH=/^(<|WORD|A\.B\.C\.D|Hostname or|X:X|H\.H\.H|\/nn|hh:mm)/;
 for(const k in H){const T=H[k],B=new Set(),go=p=>T['>'+p]||p;(function w(p){if(B.has(p))return;B.add(p);(T[p]||[]).forEach(([x])=>{if(!x||x==='|'||x==='<cr>'||/^LINE/.test(x))return;const v=!!window.IOSIF[x]||PH.test(x),q=go(window.IOSIF[x]?p+' <if>':p?p+' '+x:x);
   if(T[q])return w(q);if(k==='exec'&&/^show \S/.test(q)){T[q]=[['|','Output modifiers'],['<cr>','<cr>']];T['?'+q]=1;return} // odprt: simulator (mreza.js) pozna tudi daljše oblike
   if(v&&!VEC.test(q)){T[q]=[['<cr>','<cr>']];T['?'+q]=1}})})('')}}
// service timestamps … datetime: msec, localtime, show-timezone in year v poljubnem vrstnem redu
{const T=window.IOSHELP.config,O={localtime:'Use local time zone for timestamps',msec:'Include milliseconds in timestamp','show-timezone':'Add time zone information to timestamp',year:'Include year in timestamp'};
 (function go(p,left){T[p]=[...left.map(w=>[w,O[w]]),['<cr>','<cr>']];left.forEach(w=>go(p+' '+w,left.filter(x=>x!==w)))})('service timestamps log datetime',Object.keys(O))}
// razširjeni ACL: protokol → vir → (vrata) → cilj → (vrata, možnosti); vozlišča #tcp0…#tcp4 si delijo vsi zapisi
{const P=['Port number',{tcp:{bgp:'Border Gateway Protocol (179)',domain:'Domain Name Service (53)',echo:'Echo (7)',ftp:'File Transfer Protocol (21)','ftp-data':'FTP data connections (20)',nntp:'Network News Transport Protocol (119)',pop3:'Post Office Protocol v3 (110)',smtp:'Simple Mail Transport Protocol (25)',sunrpc:'Sun Remote Procedure Call (111)',syslog:'Syslog (514)',tacacs:'TAC Access Control System (49)',telnet:'Telnet (23)',whois:'Nicname (43)',www:'World Wide Web (HTTP, 80)'},
   udp:{bootpc:'Bootstrap Protocol (BOOTP) client (68)',bootps:'Bootstrap Protocol (BOOTP) server (67)',domain:'Domain Name Service (DNS, 53)',echo:'Echo (7)',isakmp:'Internet Security Association and Key Management Protocol (500)','non500-isakmp':'Internet Security Association and Key Management Protocol (4500)',ntp:'Network Time Protocol (123)',rip:'Routing Information Protocol (router, in.routed, 520)',snmp:'Simple Network Management Protocol (161)',snmptrap:'SNMP Traps (162)',syslog:'System Logger (514)',tacacs:'TAC Access Control System (49)',tftp:'Trivial File Transfer Protocol (69)',time:'Time (37)'}}];
 const OPS=[['eq','Match only packets on a given port number'],['gt','Match only packets with a greater port number'],['lt','Match only packets with a lower port number'],['neq','Match only packets not on a given port number'],['range','Match only packets in the range of port numbers']];
 const COM=rows(`dscp|Match packets with given dscp value
fragments|Check non-initial fragments
log|Log matches against this entry
log-input|Log matches against this entry, including input interface
option|Match packets with given IP Options value
precedence|Match packets with given precedence value
time-range|Specify a time-range
tos|Match packets with given TOS value
ttl|Match packets with given TTL value
<cr>|<cr>`),FL=rows(`ack|Match on the ACK bit
established|Match established connections
fin|Match on the FIN bit
psh|Match on the PSH bit
rst|Match on the RST bit
syn|Match on the SYN bit
urg|Match on the URG bit`),IC=rows(`<0-255>|ICMP message type
administratively-prohibited|Administratively prohibited
echo|Echo (ping)
echo-reply|Echo reply
host-unreachable|Host unreachable
net-unreachable|Net unreachable
packet-too-big|Fragmentation needed and DF set
port-unreachable|Port unreachable
redirect|All redirects
time-exceeded|All time exceededs
ttl-exceeded|TTL exceeded
unreachable|All unreachables`);
 const addr=(T,n,w,next)=>{const W=w[0].toUpperCase()+w.slice(1);T[n]=[['A.B.C.D',W+' address'],['any',`Any ${w} host`],['host',`A single ${w} host`],['object-group',W+' network object group'],...(T[n]||[])];
   T[n+' A.B.C.D']=[['A.B.C.D',W+' wildcard bits']];T[n+' host']=[['Hostname or A.B.C.D',W+' address']];T[n+' object-group']=[['WORD',W+' network object-group name']];
   ['A.B.C.D A.B.C.D','any','host Hostname or A.B.C.D','object-group WORD'].forEach(x=>T['>'+n+' '+x]=next)};
 const ports=(T,n,k,next)=>{const L=[['<0-65535>',P[0]],...Object.entries(P[1][k])];OPS.forEach(([o])=>{T[n+' '+o]=L;L.forEach(([p])=>{if(o==='range'){T[`${n} range ${p}`]=L;L.forEach(([q])=>T[`>${n} range ${p} ${q}`]=next)}else T[`>${n} ${o} ${p}`]=next})})};
 for(const [c,B] of [['ext-nacl',['permit','deny']],['config',['access-list <100-199> permit','access-list <100-199> deny']]]){const T=window.IOSHELP[c];
   for(const k of ['tcp','udp','icmp','ip']){const pt=k==='tcp'||k==='udp',n='#'+k;
     if(pt){T[n+'1']=OPS.slice();ports(T,n+'1',k,n+'2');addr(T,n+'2','destination',n+'3');T[n+'3']=[...OPS,...(k==='tcp'?FL:[]),...COM];ports(T,n+'3',k,n+'4');T[n+'4']=[...(k==='tcp'?FL:[]),...COM]}
     else T[n+'3']=[...(k==='icmp'?IC:[]),...COM];
     addr(T,n+'0','source',n+'1');addr(T,n+'1','destination',n+'3');
     [n+'3',n+'4'].forEach(m=>{T[m+' time-range']=[['WORD','Time-range entry name']];T[m+' time-range WORD']=[['log','Log matches against this entry'],['<cr>','<cr>']];T[m+' log']=[['WORD','User defined cookie (max of 64 char)'],['<cr>','<cr>']];FL.forEach(([f])=>T[`>${m} ${f}`]=n+'4');if(k==='icmp')IC.forEach(([f])=>T[`>${m} ${f}`]='#ip3')})}
   B.forEach(b=>rows(PROTO).forEach(([p])=>{if(p==='object-group'){T[`${b} object-group`]=[['WORD','Service object group name']];T[`>${b} object-group WORD`]='#ip0'}else T[`>${b} ${p}`]='#'+(/^(tcp|udp|icmp)$/.test(p)?p:'ip')+'0'}))}}
})();
