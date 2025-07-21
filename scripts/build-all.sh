#!/bin/bash

# Script para compilar todos los servidores MCP
set -e

echo "🔨 Compilando todos los servidores MCP..."
echo

# Contador de éxitos y fallos
success_count=0
failed_count=0
failed_servers=()

# Buscar todos los directorios que contengan package.json (servidores MCP)
for server_dir in */; do
    # Verificar si es un directorio de servidor MCP
    if [[ -f "${server_dir}package.json" && -f "${server_dir}tsconfig.json" ]]; then
        server_name=$(basename "$server_dir")
        
        echo "📦 Compilando: $server_name"
        
        # Cambiar al directorio del servidor
        cd "$server_dir"
        
        # Verificar si existen node_modules
        if [[ ! -d "node_modules" ]]; then
            echo "   📥 Instalando dependencias..."
            npm install
        fi
        
        # Compilar TypeScript
        if npm run build > /dev/null 2>&1; then
            echo "   ✅ $server_name compilado exitosamente"
            ((success_count++))
        else
            echo "   ❌ Error compilando $server_name"
            failed_servers+=("$server_name")
            ((failed_count++))
        fi
        
        # Volver al directorio raíz
        cd ..
        echo
    fi
done

# Resumen final
echo "📊 Resumen de compilación:"
echo "   ✅ Exitosos: $success_count"
echo "   ❌ Fallidos: $failed_count"

if [[ $failed_count -gt 0 ]]; then
    echo "   🚨 Servidores con errores:"
    for server in "${failed_servers[@]}"; do
        echo "      - $server"
    done
    echo
    echo "💡 Para ver errores detallados:"
    for server in "${failed_servers[@]}"; do
        echo "   cd $server && npm run build"
    done
    exit 1
else
    echo "   🎉 ¡Todos los servidores compilados correctamente!"
fi