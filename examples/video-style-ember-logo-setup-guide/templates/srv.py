# Test server: every connection is limited to the same speed, like many real download servers.
import http.server,socketserver,time,hashlib,sys,re
R=int(float(sys.argv[2])*2**20) if sys.argv[1]!='sha' else 0
M=2**20;BLK=bytes((i*31+7)%251 for i in range(M))
SZ={'debian-13-netinst.iso':240,'holiday-video.mp4':64,'music-album.zip':96,'photo-pack.zip':48,'user-guide.pdf':12,'drone-footage.mp4':150,'podcast-episode-12.mp3':36,'fonts.zip':18,'open-map-data.zip':200,'wallpapers.png':9,'linux-image.iso':192}
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def do_GET(s):
        n=s.path.split('?')[0].strip('/')
        if n in('','index.html'):
            b=open(__file__.replace('srv.py','page.html'),'rb').read();s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b);return
        if n not in SZ:s.send_error(404);return
        T=SZ[n]*M;a,b=0,T-1;m=re.match(r'bytes=(\d+)-(\d*)',s.headers.get('Range',''))
        if m:a=int(m[1]);b=min(int(m[2]) if m[2] else T-1,T-1)
        s.send_response(206 if m else 200);s.send_header('Accept-Ranges','bytes');s.send_header('Content-Type','application/octet-stream');s.send_header('Content-Disposition',f'attachment; filename="{n}"');s.send_header('ETag',f'"{n}"')
        if m:s.send_header('Content-Range',f'bytes {a}-{b}/{T}')
        s.send_header('Content-Length',str(b-a+1));s.end_headers()
        t0=time.time();p=a;C=32768
        try:
            while p<=b:
                k=min(C,b-p+1);o=p%M;d=BLK[o:o+k]
                if len(d)<k:d+=BLK[:k-len(d)]
                s.wfile.write(d);p+=k;w=t0+(p-a)/R-time.time()
                if w>0:time.sleep(w)
        except OSError:pass
class S(socketserver.ThreadingMixIn,http.server.HTTPServer):daemon_threads=True;request_queue_size=128
if __name__=='__main__':
    if sys.argv[1]=='sha':
        h=hashlib.sha256()
        for _ in range(SZ[sys.argv[2]] if len(sys.argv)>2 else 0):h.update(BLK)
        print(h.hexdigest())
    else:S(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
