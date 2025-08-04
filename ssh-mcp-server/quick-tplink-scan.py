#!/usr/bin/env python3

import asyncio
import aiohttp
import socket
from urllib.parse import urlparse
import ssl

# Candidate IPs to check
CANDIDATE_IPS = [
    "192.168.1.1",
    "192.168.0.1", 
    "192.168.2.1",
    "192.168.0.2"  # Added the specific IP you're looking for
]

# Common TP-Link credentials
CREDENTIALS = [
    ("admin", "admin"),
    ("admin", "password"),
    ("admin", "1234"),
    ("admin", ""),
]

def check_port_open(ip, port, timeout=2):
    """Quick port check"""
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(timeout)
        result = sock.connect_ex((ip, port))
        sock.close()
        return result == 0
    except:
        return False

async def check_web_interface(session, ip):
    """Check if device has web interface"""
    results = []
    
    protocols_ports = [
        ("http", 80),
        ("http", 8080),
        ("https", 443),
        ("https", 8443)
    ]
    
    for protocol, port in protocols_ports:
        if not check_port_open(ip, port, timeout=1):
            continue
            
        url = f"{protocol}://{ip}:{port}"
        
        try:
            # Create SSL context that ignores certificate errors
            ssl_context = ssl.create_default_context()
            ssl_context.check_hostname = False
            ssl_context.verify_mode = ssl.CERT_NONE
            
            connector = aiohttp.TCPConnector(ssl=ssl_context)
            
            timeout = aiohttp.ClientTimeout(total=5)
            
            async with aiohttp.ClientSession(connector=connector, timeout=timeout) as web_session:
                async with web_session.get(url) as response:
                    if response.status == 200:
                        content = await response.text()
                        
                        # Check for TP-Link indicators
                        tplink_indicators = [
                            "tp-link", "tplink", "TL-", "Archer", "Deco",
                            "Router", "Wireless", "login", "password"
                        ]
                        
                        is_tplink = any(indicator.lower() in content.lower() 
                                      for indicator in tplink_indicators)
                        
                        title = ""
                        if "<title>" in content:
                            start = content.lower().find("<title>") + 7
                            end = content.lower().find("</title>", start)
                            if end > start:
                                title = content[start:end].strip()
                        
                        results.append({
                            'ip': ip,
                            'url': url,
                            'title': title,
                            'is_tplink': is_tplink,
                            'has_login': 'login' in content.lower() or 'password' in content.lower()
                        })
                        
                        print(f"✅ {url} - {title[:50]}{'...' if len(title) > 50 else ''}")
                        if is_tplink:
                            print(f"   🎯 TP-Link detectado!")
                        
        except asyncio.TimeoutError:
            print(f"⏱️  {url} - Timeout")
        except Exception as e:
            print(f"❌ {url} - Error: {str(e)[:30]}...")
    
    return results

async def try_basic_auth(session, url, username, password):
    """Try basic authentication"""
    try:
        auth = aiohttp.BasicAuth(username, password)
        
        ssl_context = ssl.create_default_context()
        ssl_context.check_hostname = False
        ssl_context.verify_mode = ssl.CERT_NONE
        
        connector = aiohttp.TCPConnector(ssl=ssl_context)
        timeout = aiohttp.ClientTimeout(total=5)
        
        async with aiohttp.ClientSession(connector=connector, timeout=timeout) as web_session:
            async with web_session.get(url, auth=auth) as response:
                if response.status == 200:
                    content = await response.text()
                    
                    # Check for admin panel indicators
                    admin_indicators = [
                        "dashboard", "status", "wireless", "network",
                        "system", "administration", "settings", "logout",
                        "configuration", "setup"
                    ]
                    
                    has_admin = any(indicator in content.lower() for indicator in admin_indicators)
                    
                    if has_admin:
                        return True
                        
    except Exception as e:
        pass
    
    return False

async def main():
    print("🚀 Escaneo rápido de dispositivos TP-Link")
    print("=" * 50)
    
    found_devices = []
    
    # First, check which IPs have web interfaces
    print("🔍 Fase 1: Buscando interfaces web...")
    
    async with aiohttp.ClientSession() as session:
        for ip in CANDIDATE_IPS:
            print(f"\n📡 Escaneando {ip}...")
            
            # Check if IP is reachable
            if not any(check_port_open(ip, port, 1) for port in [80, 8080, 443, 8443]):
                print(f"   ❌ No hay puertos web abiertos")
                continue
            
            devices = await check_web_interface(session, ip)
            found_devices.extend(devices)
    
    if not found_devices:
        print("\n❌ No se encontraron dispositivos con interfaz web accesible")
        return
    
    print(f"\n🔍 Fase 2: Probando credenciales en {len(found_devices)} dispositivos...")
    
    # Try credentials on found devices
    successful_logins = []
    
    async with aiohttp.ClientSession() as session:
        for device in found_devices:
            print(f"\n🔐 Probando credenciales en {device['url']}...")
            
            for username, password in CREDENTIALS:
                print(f"   👤 {username}/{password}... ", end="")
                
                success = await try_basic_auth(session, device['url'], username, password)
                
                if success:
                    print("✅ ¡ÉXITO!")
                    successful_logins.append({
                        **device,
                        'username': username,
                        'password': password
                    })
                    break
                else:
                    print("❌")
    
    # Results summary
    print(f"\n📊 RESULTADOS FINALES:")
    print("=" * 40)
    
    if successful_logins:
        print(f"🎉 ¡Encontrados {len(successful_logins)} dispositivos accesibles!")
        
        for i, device in enumerate(successful_logins, 1):
            print(f"\n{i}. 🌐 {device['url']}")
            print(f"   📄 Título: {device['title']}")
            print(f"   🎯 TP-Link: {'✅ Confirmado' if device['is_tplink'] else '❓ Posible'}")
            print(f"   👤 Usuario: {device['username']}")
            print(f"   🔑 Password: {device['password']}")
            print(f"   🔗 ACCESO: {device['url']} (admin/{device['password']})")
            
    else:
        print("❌ No se pudo acceder a ningún dispositivo con las credenciales probadas")
        
        if found_devices:
            print(f"\n💡 Dispositivos encontrados pero sin acceso:")
            for device in found_devices:
                print(f"   - {device['url']} ({device['title']})")
            
            print(f"\n🔧 Prueba manualmente:")
            print(f"   - Credenciales diferentes")
            print(f"   - Interfaz de configuración específica del modelo")
            print(f"   - Reset del dispositivo si es tuyo")
    
    # Special note about 192.168.0.2
    if any("192.168.0.2" in device['url'] for device in successful_logins):
        print(f"\n🎯 ¡192.168.0.2 ENCONTRADO Y ACCESIBLE!")
        device_002 = next(d for d in successful_logins if "192.168.0.2" in d['url'])
        print(f"🔗 Accede directamente: {device_002['url']}")
        print(f"👤 Credenciales: {device_002['username']}/{device_002['password']}")
    elif any("192.168.0.2" in device['url'] for device in found_devices):
        print(f"\n⚠️  192.168.0.2 encontrado pero sin acceso con credenciales estándar")
        print(f"💡 Prueba credenciales específicas del modelo TP-Link")

if __name__ == "__main__":
    asyncio.run(main())