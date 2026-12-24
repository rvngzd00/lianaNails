from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent.parent)
class Handler(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  if path.split('?')[0]=='/':path='/preview/standalone.html'
  if path.startswith('/assets/'):path='/public'+path
  return super().translate_path(path)
ThreadingHTTPServer(('127.0.0.1',4173),Handler).serve_forever()
