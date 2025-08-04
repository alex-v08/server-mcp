#!/usr/bin/env python3

import requests
import base64
from requests.auth import HTTPBasicAuth
import sys

def check_tplink_router(ip="192.168.1.1"):
    print(f"🔍 Verificando dispositivo TP-Link en {ip}...")
    
    # Common TP-Link web interface ports
    ports = [80, 8080, 443, 8443]
    protocols = ['http', 'https']
    
    for protocol in protocols:
        for port in ports:
            url = f"{protocol}://{ip}:{port}"
            try:
                print(f"📡 Probando {url}...")
                
                # Try without authentication first
                response = requests.get(url, timeout=5, verify=False)
                
                if response.status_code == 200:
                    content = response.text.lower()
                    if any(keyword in content for keyword in ['tp-link', 'tplink', 'router', 'wireless']):
                        print(f"✅ Encontrado interfaz web en {url}")
                        print(f"📄 Título de página detectado en contenido")
                        
                        # Try to login with admin/admin
                        try:
                            login_response = requests.post(
                                f"{url}/userRpm/LoginRpm.htm",
                                data={'username': 'admin', 'password': 'admin'},
                                timeout=5,
                                verify=False
                            )
                            if login_response.status_code == 200:
                                print("🔓 Login exitoso con admin/admin")
                                return True
                        except:
                            pass
                        
                        # Try basic auth
                        try:
                            auth_response = requests.get(
                                url, 
                                auth=HTTPBasicAuth('admin', 'admin'),
                                timeout=5,
                                verify=False
                            )
                            if auth_response.status_code == 200:
                                print("🔓 Autenticación básica exitosa con admin/admin")
                                return True
                        except:
                            pass
                        
                elif response.status_code == 401:
                    print(f"🔒 Requiere autenticación en {url}")
                    
                    # Try basic auth
                    try:
                        auth_response = requests.get(
                            url, 
                            auth=HTTPBasicAuth('admin', 'admin'),
                            timeout=5,
                            verify=False
                        )
                        if auth_response.status_code == 200:
                            content = auth_response.text.lower()
                            if any(keyword in content for keyword in ['tp-link', 'tplink', 'router']):
                                print("✅ TP-Link detectado con credenciales admin/admin")
                                return True
                    except Exception as e:
                        print(f"❌ Error en autenticación: {e}")
                        
            except requests.exceptions.ConnectTimeout:
                print(f"⏱️ Timeout en {url}")
            except requests.exceptions.ConnectionError:
                print(f"❌ No se puede conectar a {url}")
            except Exception as e:
                print(f"❌ Error: {e}")
    
    print("❌ No se pudo acceder al dispositivo TP-Link")
    return False

def get_device_info(ip="192.168.1.1"):
    """Try to get device information"""
    print(f"\n🔍 Obteniendo información del dispositivo {ip}...")
    
    try:
        # Try common TP-Link endpoints
        endpoints = [
            "/userRpm/StatusRpm.htm",
            "/userRpm/SystemStatisticRpm.htm", 
            "/userRpm/WlanNetworkRpm.htm",
            "/cgi-bin/luci/admin/status/overview"
        ]
        
        for endpoint in endpoints:
            try:
                url = f"http://{ip}{endpoint}"
                response = requests.get(
                    url,
                    auth=HTTPBasicAuth('admin', 'admin'),
                    timeout=5
                )
                
                if response.status_code == 200:
                    print(f"✅ Acceso exitoso a {endpoint}")
                    
                    # Look for device model information
                    content = response.text
                    if "tp-link" in content.lower() or "tplink" in content.lower():
                        print("📱 Dispositivo TP-Link confirmado")
                        
                        # Try to extract model info
                        import re
                        model_patterns = [
                            r'model["\s:]+([A-Z0-9\-]+)',
                            r'Model["\s:]+([A-Z0-9\-]+)',
                            r'TL-[A-Z0-9\-]+',
                            r'Archer [A-Z0-9\-]+',
                        ]
                        
                        for pattern in model_patterns:
                            matches = re.findall(pattern, content, re.IGNORECASE)
                            if matches:
                                print(f"🏷️ Modelo detectado: {matches[0]}")
                                break
                    
                    return True
                    
            except Exception as e:
                continue
                
    except Exception as e:
        print(f"❌ Error obteniendo información: {e}")
    
    return False

if __name__ == "__main__":
    ip = sys.argv[1] if len(sys.argv) > 1 else "192.168.1.1"
    
    print("🌐 Verificador de Router TP-Link")
    print("=" * 40)
    
    if check_tplink_router(ip):
        get_device_info(ip)
        print("\n🎉 ¡Router TP-Link encontrado y accesible!")
    else:
        print("\n❌ No se pudo acceder al router TP-Link")