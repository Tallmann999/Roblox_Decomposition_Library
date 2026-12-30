"""Локальный просмотр Don’t Splash. Доступ только с этого компьютера."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import sys,webbrowser,zipfile
from pathlib import Path
from urllib.parse import unquote,urlsplit
root=Path(__file__).resolve().parent
types={'index.html':'text/html; charset=utf-8','preview.jpg':'image/jpeg','episode.mp4':'video/mp4','player.js':'text/javascript; charset=utf-8','cue.wav':'audio/wav'}
types['moment.mp4']=types['alternative.mp4']='video/mp4'
types['alternative.wav']='audio/wav'
types['sources-ab.csv']='text/csv; charset=utf-8'
concept='Don’t Splash — интерактивный концепт.html'
types['Концепт.html']=types[concept]='text/html; charset=utf-8'
class View(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.headers.get('Host')!=host:return self.send_error(403)
  rel=unquote(urlsplit(self.path).path).lstrip('/') or 'index.html'
  path=(root/rel).resolve()
  if not path.is_relative_to(root) or path.name not in types:return self.send_error(404)
  if rel in (concept,'Концепт.html'):data=(root.parent/rel).read_bytes()
  elif path.is_file(): data=path.read_bytes()
  elif path.suffix=='.mp4' and (path.parent/'Видео.zip').is_file():
   with zipfile.ZipFile(path.parent/'Видео.zip') as archive:data=archive.read(path.name)
  else:return self.send_error(404)
  self.send_response(200)
  self.send_header('Content-type',types[path.name])
  self.send_header('Content-Length',str(len(data)))
  self.end_headers()
  try:self.wfile.write(data)
  except (ConnectionAbortedError,ConnectionResetError,BrokenPipeError):pass
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),View) as server:
  host='127.0.0.1:'+str(server.server_port)
  url='http://'+host+'/'
  print(url,flush=True)
  if '--no-browser' not in sys.argv:webbrowser.open(url)
  try:server.serve_forever()
  except KeyboardInterrupt:pass
