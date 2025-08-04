#!/usr/bin/env python3

import asyncio
import sys
from playwright.async_api import async_playwright
import subprocess
import time

# Install playwright if needed
def install_playwright():
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        print("📦 Instalando Playwright...")
        subprocess.run([sys.executable, "-m", "pip", "install", "playwright"])
        subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"])

# Candidate IPs to check
CANDIDATE_IPS = [
    "192.168.1.1",
    "192.168.0.1", 
    "192.168.2.1",
    "192.168.3.1",
    "192.168.4.1",
    "192.168.5.1"
]

# Common TP-Link credentials
CREDENTIALS = [
    ("admin", "admin"),
    ("admin", "password"),
    ("admin", "1234"),
    ("admin", ""),
    ("", "admin"),
    ("user", "user")
]

async def check_tplink_device(page, ip, username, password):
    """Check if device is TP-Link and try to login"""
    try:
        protocols = ["http", "https"]
        ports = ["", ":8080", ":8443"]
        
        for protocol in protocols:
            for port in ports:
                url = f"{protocol}://{ip}{port}"
                
                try:
                    print(f"🔍 Probando {url}...")
                    
                    # Set shorter timeout for initial connection
                    await page.goto(url, timeout=5000, wait_until='load')
                    
                    # Get page content and title
                    title = await page.title()
                    content = await page.content()
                    
                    # Check if it's TP-Link
                    tplink_indicators = [
                        "tp-link", "tplink", "TL-", "Archer", "Deco",
                        "Router", "Wireless", "Access Point"
                    ]
                    
                    is_tplink = any(indicator.lower() in content.lower() or 
                                  indicator.lower() in title.lower() 
                                  for indicator in tplink_indicators)
                    
                    if is_tplink or "login" in content.lower():
                        print(f"🎯 Dispositivo encontrado en {url}")
                        print(f"   📄 Título: {title}")
                        
                        if is_tplink:
                            print(f"   ✅ TP-Link confirmado!")
                        
                        # Try to find login form
                        login_attempts = await try_login(page, url, username, password)
                        
                        if login_attempts:
                            return {
                                'ip': ip,
                                'url': url, 
                                'title': title,
                                'is_tplink': is_tplink,
                                'login_success': login_attempts,
                                'credentials': (username, password)
                            }
                    
                except Exception as e:
                    if "timeout" not in str(e).lower():
                        print(f"   ❌ Error en {url}: {str(e)[:50]}...")
                    continue
        
        return None
        
    except Exception as e:
        print(f"❌ Error general con {ip}: {e}")
        return None

async def try_login(page, url, username, password):
    """Try to login with given credentials"""
    try:
        # Common TP-Link login selectors
        username_selectors = [
            'input[name="username"]',
            'input[name="userName"]', 
            'input[name="user"]',
            'input[id="username"]',
            'input[id="userName"]',
            'input[id="user"]',
            'input[type="text"]'
        ]
        
        password_selectors = [
            'input[name="password"]',
            'input[name="passwd"]',
            'input[name="pass"]',
            'input[id="password"]',
            'input[id="passwd"]',
            'input[type="password"]'
        ]
        
        submit_selectors = [
            'input[type="submit"]',
            'button[type="submit"]',
            'input[value="Login"]',
            'input[value="Log In"]',
            'button:has-text("Login")',
            'button:has-text("Log In")',
            '#loginBtn',
            '.loginBtn'
        ]
        
        # Try to find and fill login form
        username_input = None
        password_input = None
        
        for selector in username_selectors:
            try:
                username_input = await page.wait_for_selector(selector, timeout=2000)
                if username_input:
                    break
            except:
                continue
        
        for selector in password_selectors:
            try:
                password_input = await page.wait_for_selector(selector, timeout=2000)
                if password_input:
                    break
            except:
                continue
        
        if username_input and password_input:
            print(f"   🔐 Formulario de login encontrado, probando {username}/{password}")
            
            # Clear and fill inputs
            await username_input.fill(username)
            await password_input.fill(password)
            
            # Try to submit
            for selector in submit_selectors:
                try:
                    submit_btn = await page.wait_for_selector(selector, timeout=1000)
                    if submit_btn:
                        await submit_btn.click()
                        break
                except:
                    continue
            else:
                # Try pressing Enter
                await password_input.press('Enter')
            
            # Wait for response
            await page.wait_for_timeout(3000)
            
            # Check if login was successful
            current_url = page.url
            new_content = await page.content()
            
            success_indicators = [
                "dashboard", "status", "wireless", "network",
                "system", "administration", "settings", "logout"
            ]
            
            error_indicators = [
                "invalid", "incorrect", "error", "failed", "wrong"
            ]
            
            has_success = any(indicator in new_content.lower() for indicator in success_indicators)
            has_error = any(indicator in new_content.lower() for indicator in error_indicators)
            
            if has_success and not has_error:
                print(f"   🎉 ¡LOGIN EXITOSO! Credenciales: {username}/{password}")
                return True
            elif has_error:
                print(f"   ❌ Login fallido: credenciales incorrectas")
                return False
            else:
                print(f"   ⚠️  Estado de login incierto")
                return None
        else:
            print(f"   ❌ No se encontró formulario de login")
            return False
            
    except Exception as e:
        print(f"   ❌ Error en login: {e}")
        return False

async def scan_devices():
    """Main scanning function"""
    install_playwright()
    
    print("🚀 Iniciando escaneo automatizado de dispositivos TP-Link")
    print("=" * 60)
    
    found_devices = []
    
    async with async_playwright() as p:
        # Launch browser
        browser = await p.chromium.launch(
            headless=True,  # Set to False to see browser
            args=['--disable-web-security', '--ignore-certificate-errors']
        )
        
        context = await browser.new_context(
            ignore_https_errors=True
        )
        
        page = await context.new_page()
        
        # Check each IP with each credential combination
        for ip in CANDIDATE_IPS:
            print(f"\n🔍 Escaneando {ip}...")
            
            device_found = False
            for username, password in CREDENTIALS:
                if device_found:
                    break
                    
                print(f"   🔐 Probando credenciales: {username}/{password}")
                
                result = await check_tplink_device(page, ip, username, password)
                
                if result:
                    found_devices.append(result)
                    device_found = True
                    print(f"   ✅ Dispositivo configurado y accesible!")
                    break
                
                # Small delay between attempts
                await asyncio.sleep(1)
            
            if not device_found:
                print(f"   ❌ No se pudo acceder a {ip}")
        
        await browser.close()
    
    # Summary
    print(f"\n📊 RESULTADOS DEL ESCANEO:")
    print("=" * 40)
    
    if found_devices:
        print(f"🎉 ¡Encontrados {len(found_devices)} dispositivos accesibles!")
        
        for i, device in enumerate(found_devices, 1):
            print(f"\n{i}. 🌐 {device['url']}")
            print(f"   📄 Título: {device['title']}")
            print(f"   🎯 TP-Link: {'✅ Sí' if device['is_tplink'] else '❓ Posible'}")
            print(f"   🔐 Credenciales: {device['credentials'][0]}/{device['credentials'][1]}")
            print(f"   🔓 Login: {'✅ Exitoso' if device['login_success'] else '❌ Fallido'}")
            
            if device['login_success']:
                print(f"   🔗 ACCESO DIRECTO: {device['url']}")
                print(f"   👤 Usuario: {device['credentials'][0]}")
                print(f"   🔑 Password: {device['credentials'][1]}")
        
        # Special check for 192.168.0.2 access
        print(f"\n🎯 VERIFICACIÓN ESPECIAL:")
        print(f"Para acceder a 192.168.0.2, busca en los dispositivos encontrados:")
        print(f"- Configuración de red/DHCP")
        print(f"- Lista de dispositivos conectados") 
        print(f"- Tabla de enrutamiento")
        print(f"- Configuración de VLANs")
        
    else:
        print(f"❌ No se encontraron dispositivos accesibles")
        print(f"💡 Posibles causas:")
        print(f"   - Credenciales diferentes a las probadas")
        print(f"   - Interfaces web deshabilitadas")
        print(f"   - Filtrado de IP o firewall")
        print(f"   - Dispositivos no son TP-Link")

if __name__ == "__main__":
    asyncio.run(scan_devices())