"""Servidor local do Space Invaders.

Serve a pasta do projeto, abre o navegador e desliga o cache, para que
um simples F5 sempre carregue a versão mais recente dos arquivos.
Use pelo JOGAR.bat (duplo clique) ou: python servidor.py
"""

import http.server
import os
import socket
import socketserver
import threading
import webbrowser

# O servidor tenta estas portas, da primeira à última, até achar uma livre
PORTAS = range(8000, 8011)

# Sempre serve a pasta onde este arquivo está, não importa de onde foi aberto
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    # No Windows, o tipo de .js às vezes vem errado do registro do sistema e
    # o navegador recusa os módulos. Aqui fixamos o tipo certo.
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
    }

    # Cache desligado: o navegador pede os arquivos de novo a cada carga
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    # Só mostra problemas (404 etc.), sem uma linha para cada arquivo
    def log_message(self, formato, *args):
        codigo = str(args[1]) if len(args) > 1 else ""
        if codigo.startswith(("4", "5")) and "favicon" not in str(args[0]):
            super().log_message(formato, *args)


class Servidor(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def abrir_servidor():
    for porta in PORTAS:
        try:
            return Servidor(("0.0.0.0", porta), Handler), porta
        except OSError:
            continue
    return None, None


def ip_da_rede():
    """Endereço do computador na rede local (para testar no celular)."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))  # não envia nada, só descobre a rota
            return s.getsockname()[0]
    except OSError:
        return None


def main():
    servidor, porta = abrir_servidor()

    if servidor is None:
        print(f"Não consegui abrir nenhuma porta entre {PORTAS[0]} e {PORTAS[-1]}.")
        print("Feche outros servidores abertos e tente de novo.")
        return

    endereco = f"http://127.0.0.1:{porta}/"
    ip = ip_da_rede()

    print("=" * 56)
    print("  SPACE INVADERS - servidor rodando")
    print("=" * 56)
    print(f"  No computador:  {endereco}")
    if ip:
        print(f"  No celular:     http://{ip}:{porta}/   (mesmo Wi-Fi)")
    print()
    print("  Para ATUALIZAR o jogo depois de mudar um arquivo: F5.")
    print("  Para PARAR o servidor: feche esta janela.")
    print("=" * 56)

    # Abre o navegador um instante depois que o servidor já estiver ouvindo
    threading.Timer(0.8, webbrowser.open, args=(endereco,)).start()

    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        servidor.server_close()


if __name__ == "__main__":
    main()
