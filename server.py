import http.server
import socketserver
import webbrowser
import threading
import time
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # Serve from script directory
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        # Format the log message safely, avoiding indexing args directly
        msg = format % args
        # Silence normal GET logs for assets, but show errors or data downloads
        if "GET" in msg and not (self.path.endswith('.csv') or " 404 " in msg or " 500 " in msg):
            return
        sys.stdout.write("%s - - [%s] %s\n" %
                         (self.client_address[0],
                          self.log_date_time_string(),
                          msg))

def launch_browser():
    # Allow socket to bind
    time.sleep(1.2)
    url = f"http://localhost:{PORT}/index.html"
    print(f"Opening dashboard in your browser: {url}")
    webbrowser.open(url)

def main():
    # Ensure current directory matches script path
    os.chdir(DIRECTORY)
    
    # Start local browser trigger asynchronously
    threading.Thread(target=launch_browser, daemon=True).start()
    
    # Enable address reuse to prevent "Address already in use" errors on restart
    socketserver.TCPServer.allow_reuse_address = True
    
    try:
        with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
            print("="*60)
            print(f"  Sales Analytics Dashboard is running on port {PORT}")
            print(f"  Directory: {DIRECTORY}")
            print("  Press Ctrl+C to terminate the local server session.")
            print("="*60)
            httpd.serve_forever()
    except PermissionError:
        print(f"Error: Port {PORT} permission denied. Run as administrator or use a different port.")
    except OSError as e:
        print(f"Error starting server: {e}. Port {PORT} might already be occupied.")
    except KeyboardInterrupt:
        print("\nLocal server terminated. Thank you for using SalesInsights Dashboard!")
        sys.exit(0)

if __name__ == "__main__":
    main()
