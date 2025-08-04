#!/usr/bin/env python3

import subprocess
import re
import concurrent.futures
import socket
from urllib.parse import urlparse
import sys

def check_host_alive(ip):
    """Quick ping check"""
    try:
        result = subprocess.run(['ping', '-c', '1', '-W', '1', ip], 
                              capture_output=True, text=True, timeout=3)
        return result.returncode == 0
    except:
        return False

def check_mac_vendor(ip):
    """Try to get MAC address and check if it's TP-Link"""
    try:
        # Try ARP table first
        result = subprocess.run(['arp', '-n', ip], capture_output=True, text=True)
        if result.returncode == 0:
            output = result.stdout
            # Extract MAC address
            mac_match = re.search(r'([0-9a-f]{2}[:-]){5}[0-9a-f]{2}', output, re.I)
            if mac_match:
                mac = mac_match.group()
                # TP-Link OUI prefixes
                tplink_ouis = [
                    '14:cc:20', '50:c7:bf', '60:e3:27', 'a4:2b:b0',
                    'b0:95:75', 'c4:e9:84', 'e8:de:27', 'f4:f2:6d',
                    '18:d6:c7', '1c:61:b4', '20:76:93', '50:d4:f7',
                    '64:70:02', '74:da:38', '90:f6:52', 'ac:84:c6',
                    'b0:4e:26', 'c0:25:5c', 'e0:28:6d', 'f0:9f:c2'
                ]
                
                mac_prefix = mac[:8].lower()
                for oui in tplink_ouis:
                    if mac_prefix == oui.lower():
                        print(f"🎯 TP-Link encontrado por MAC: {ip} ({mac})")
                        return True
    except:
        pass
    return False

def scan_tplink_network():
    """Comprehensive TP-Link device discovery"""
    
    print("🔍 Buscando equipos TP-Link en la red...")
    print("=" * 50)
    
    # Get current network info
    try:
        result = subprocess.run(['ip', 'route', 'show'], capture_output=True, text=True)
        networks = []
        
        for line in result.stdout.split('\n'):
            if 'dev' in line and ('192.168.' in line or '10.' in line or '172.' in line):
                # Extract network range
                network_match = re.search(r'(\d+\.\d+\.\d+\.\d+/\d+)', line)
                if network_match:
                    networks.append(network_match.group(1))
        
        print(f"📡 Redes detectadas: {networks}")
        
    except:
        # Fallback to common networks
        networks = ['192.168.1.0/24', '192.168.0.0/24', '192.168.2.0/24']
        print(f"📡 Usando redes por defecto: {networks}")
    
    # Quick host discovery with nmap
    active_hosts = []
    for network in networks:
        try:
            print(f"🔍 Escaneando {network}...")
            result = subprocess.run(['nmap', '-sn', '-T4', network], 
                                  capture_output=True, text=True, timeout=30)
            
            # Extract active IPs
            for line in result.stdout.split('\n'):
                if 'Nmap scan report for' in line:
                    ip_match = re.search(r'(\d+\.\d+\.\d+\.\d+)', line)
                    if ip_match:
                        ip = ip_match.group(1)
                        active_hosts.append(ip)
                        
        except Exception as e:
            print(f"❌ Error escaneando {network}: {e}")
    
    print(f"🖥️  Hosts activos encontrados: {len(active_hosts)}")
    
    # Check each host for TP-Link characteristics
    tplink_candidates = []
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as executor:
        # Check MAC addresses
        mac_futures = {executor.submit(check_mac_vendor, ip): ip for ip in active_hosts}
        
        for future in concurrent.futures.as_completed(mac_futures):
            ip = mac_futures[future]
            try:
                if future.result():
                    tplink_candidates.append(ip)
            except:
                pass
    
    # Port scan for web interfaces on candidates
    if tplink_candidates:
        print(f"\n🎯 Candidatos TP-Link por MAC: {tplink_candidates}")
        
        for ip in tplink_candidates:
            print(f"\n🔍 Analizando {ip}...")
            
            # Check common router ports
            ports = [80, 8080, 443, 8443, 8080, 1900]  # Added UPnP port
            open_ports = []
            
            for port in ports:
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                sock.settimeout(2)
                result = sock.connect_ex((ip, port))
                if result == 0:
                    open_ports.append(port)
                sock.close()
            
            if open_ports:
                print(f"  🌐 Puertos abiertos: {open_ports}")
                
                # Try to access web interface
                for port in [80, 8080, 443]:
                    if port in open_ports:
                        protocol = 'https' if port == 443 else 'http'
                        url = f"{protocol}://{ip}:{port}"
                        print(f"  🔗 Interfaz web posible: {url}")
                        print(f"  🔐 Prueba: admin/admin o admin/{ip.split('.')[-1]}")
            else:
                print(f"  ❌ No hay puertos web abiertos")
    
    # Additional scan for devices that might be TP-Link by behavior
    print(f"\n🔍 Verificación adicional de patrones TP-Link...")
    
    # Look for devices with filtered ports (common in routers)
    potential_routers = []
    for ip in active_hosts:
        if ip not in tplink_candidates:
            # Quick port scan
            try:
                result = subprocess.run(['nmap', '-p', '80,8080,443,23,22', ip, '-T4'], 
                                      capture_output=True, text=True, timeout=10)
                if 'filtered' in result.stdout:
                    potential_routers.append(ip)
            except:
                pass
    
    if potential_routers:
        print(f"📡 Posibles routers adicionales: {potential_routers}")
        for ip in potential_routers[:5]:  # Limit to first 5
            print(f"  🔍 {ip} - Probar http://{ip} con admin/admin")
    
    # Summary
    print(f"\n📋 RESUMEN:")
    print(f"✅ Hosts activos: {len(active_hosts)}")
    print(f"🎯 Candidatos TP-Link (MAC): {len(tplink_candidates)}")
    print(f"📡 Posibles routers: {len(potential_routers)}")
    
    all_candidates = list(set(tplink_candidates + potential_routers))
    if all_candidates:
        print(f"\n🎯 DISPOSITIVOS A REVISAR:")
        for i, ip in enumerate(all_candidates[:10], 1):
            print(f"{i}. http://{ip} (admin/admin)")
    else:
        print(f"\n❌ No se encontraron candidatos TP-Link claros")
        print(f"💡 Revisa manualmente las IPs activas:")
        for ip in active_hosts[:10]:
            print(f"   - http://{ip}")

if __name__ == "__main__":
    scan_tplink_network()