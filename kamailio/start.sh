#!/bin/bash
# Kamailio e keepalived vivem juntos: se um morre, o container morre e o VIP muda de dono.
cat > /tmp/keepalived.conf <<K
global_defs { router_id $MY_IP }
vrrp_instance VOIP {
  state BACKUP
  nopreempt
  interface eth0
  virtual_router_id 51
  priority $PRIO
  advert_int 1
  unicast_src_ip $MY_IP
  unicast_peer { $PEER_IP }
  virtual_ipaddress { 172.30.0.10/24 }
}
K
sed -e "s|@MY_IP@|$MY_IP|g" -e "s|@LAN_IP@|$LAN_IP|g" -e "s|@ALLOWED_NET@|$ALLOWED_NET|g" /etc/kamailio/kamailio.cfg > /tmp/kamailio.cfg
trap 'kill $(jobs -p) 2>/dev/null; wait; exit 0' TERM INT
kamailio -f /tmp/kamailio.cfg -DD -E & 
sleep 1
keepalived -f /tmp/keepalived.conf -n -l &
wait -n; echo "processo terminou, saindo"; kill $(jobs -p) 2>/dev/null; exit 1
