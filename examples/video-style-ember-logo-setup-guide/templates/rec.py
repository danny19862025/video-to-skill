# Records the real app (screen :77) and a real browser (screen :78) on one clock.
# Needs S (this folder), D (an empty test home), APP (the program) and EXT (the unpacked extension) in the environment.
# WARNING: it empties OUT and D/df first. Use throwaway folders only.
import subprocess as sp,time,json,os,re,math,hashlib,shutil,sys
S=os.environ['S'];D=os.environ['D'];B=os.environ['APP'];OUT=os.environ['OUT'];U='http://localhost:8088/'
assert os.path.isfile(OUT+'/.video-test-folder'),'create OUT/.video-test-folder to confirm OUT is a throwaway folder'
shutil.rmtree(D+'/df',ignore_errors=True);os.makedirs(D+'/df');os.makedirs(S+'/raw',exist_ok=True)
for f in os.listdir(OUT):
    if f=='.video-test-folder':continue
    p=OUT+'/'+f;shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
E1=dict(os.environ,DISPLAY=':77');E2=dict(os.environ,DISPLAY=':78');P=[]
P.append(sp.Popen(['Xvfb',':77','-screen','0','2400x1560x24'],stderr=sp.DEVNULL));P.append(sp.Popen(['Xvfb',':78','-screen','0','2400x1560x24'],stderr=sp.DEVNULL));P.append(sp.Popen(['python3',S+'/srv.py','8088','1']));time.sleep(1)
def cli(*a):return sp.run([B,*a],env=E1,capture_output=True,text=True).stdout
cli('config','--dir',OUT)
EV=[];MK=[];pos={1:[600,390],2:[600,600]}
def ev(k,d=1):EV.append([time.time(),d,k,*pos[d]])
def mark(n):MK.append([time.time(),n]);print(n,flush=True)
def x(*a,d=1):sp.run(['xdotool',*map(str,a)],env=E1 if d==1 else E2)
def mv(X,Y,s=.6,d=1):
    a=pos[d][:];n=max(2,int(s*40));t0=time.time();ev('move',d)
    for i in range(1,n+1):
        u=i/n;u=u*u*u*(u*(6*u-15)+10);q=[a[0]+(X-a[0])*u,a[1]+(Y-a[1])*u];x('mousemove',round(q[0]*2),round(q[1]*2),d=d);pos[d]=q;ev('at',d);w=t0+s*i/n-time.time()
        if w>0:time.sleep(w)
def click(X,Y,s=.6,d=1,b=1):mv(X,Y,s,d);time.sleep(.12);ev('click',d);x('click',b,d=d);time.sleep(.1)
def typ(s,delay=38):
    ev('type');x('type','--delay',delay,s)
def paste(s):
    p=sp.Popen(['xclip','-selection','clipboard','-l','2'],env=E1,stdin=sp.PIPE);p.stdin.write(s.encode());p.stdin.close();time.sleep(.2);ev('key');x('key','ctrl+v')
def app():
    p=sp.Popen([B],env=E1,stdout=sp.DEVNULL,stderr=sp.DEVNULL);P.append(p);time.sleep(4.2)
    for _ in range(40):
        w=sp.run(['xdotool','search','--name','Download Fast'],env=E1,capture_output=True,text=True).stdout.split()
        g=[sp.run(['xdotool','getwindowgeometry',i],env=E1,capture_output=True,text=True).stdout for i in w]
        ok=[i for i,q in zip(w,g) if '520x520' not in q and 'Geometry' in q]
        if ok:
            x('windowsize',ok[-1],2400,1560,'windowmove',ok[-1],0,0);x('windowfocus',ok[-1]);time.sleep(.8);return p
        time.sleep(.1)
    raise SystemExit('no window')
def ls():return json.loads(cli('list','--json'))
def clear():
    for q in ls():cli('remove',str(q['id']),'--delete-file')
    time.sleep(.6)
def grab(d):
    f=open(f'{S}/raw/{d}.log','w');return sp.Popen(['ffmpeg','-y','-nostdin','-copyts','-f','x11grab','-draw_mouse','0','-framerate','30','-video_size','2400x1560','-i',f':{76+d}','-vf','showinfo','-fps_mode','passthrough','-c:v','libx264','-preset','ultrafast','-crf','10','-threads','2',f'{S}/raw/{d}.mkv'],stderr=f)
A=app();r,w=os.pipe();br=sp.Popen(['node',S+'/br.mjs'],env=E2,stdin=r,stdout=open(S+'/br.log','w'),stderr=sp.STDOUT);P.append(br);time.sleep(6)
G=[grab(1),grab(2)];time.sleep(2)
try:
    mark('open');mv(760,560,1.2);time.sleep(3.5)
    # step 2
    mark('ext');click(1152,733,.8);time.sleep(.8);click(556,167,.7);time.sleep(2.2);mv(1000-160,358,.8);time.sleep(.9);mv(840,421,.5);time.sleep(.8);mv(840,484,.5);time.sleep(1.6);click(767,649,.6);time.sleep(.6)
    mark('hand');mv(923,293,1.1,2);time.sleep(.5);click(923,293,.1,2);time.sleep(4.5);mark('handapp');mv(640,470,.7);time.sleep(5)
    clear()
    # step 3
    mark('add');click(373,733,.9);time.sleep(.7);typ(U+'debian-13-netinst.iso');time.sleep(.7);mv(770,400,.6);time.sleep(1.6);click(816,618,.7);time.sleep(6)
    mark('pause');click(480,170,.7);time.sleep(.6);click(476,733,.8);time.sleep(2.6);click(433,733,.5);time.sleep(3)
    mark('close');before=ls()[0]['done'] if 'done' in ls()[0] else ls()[0];x('mousemove',10,10);cli('stop');A.wait(10);time.sleep(1.5);A=app();pos[1]=[600,390];mark('reopen');time.sleep(5.5)
    clear();mark('race');u=U+'holiday-video.mp4';cli('add','-c','1','--name','one-connection.mp4',u.replace('localhost','127.0.0.1'));cli('add','-c','8','--name','eight-connections.mp4',u);time.sleep(13)
    print(ls());clear()
    # step 4
    mark('many');click(373,733,.8);time.sleep(.6);paste('\n'.join(U+n for n in('open-map-data.zip','drone-footage.mp4','music-album.zip','photo-pack.zip','podcast-episode-12.mp3')));time.sleep(1.4);click(816,618,.8);time.sleep(3.6)
    mark('order');click(480,410,.8);time.sleep(.6);click(579,733,.8);time.sleep(2.6)
    mark('limit');click(1152,733,.8);time.sleep(.8);click(777,369,.8);time.sleep(.3);typ('2M',160);time.sleep(1);click(844,649,.7);time.sleep(5)
    mark('window');click(1152,733,.8);time.sleep(.7);click(342,412,.8);time.sleep(.5);click(410,455,.5);x('key','ctrl+a');typ('23:00',90);click(533,455,.5);x('key','ctrl+a');typ('07:00',90);time.sleep(2.2);click(767,649,.7);time.sleep(.5)
    cli('config','--limit','0');clear()
    # step 5
    h=lambda n:sp.run(['python3',S+'/srv.py','sha',n],capture_output=True,text=True).stdout.strip();good=h('photo-pack.zip')
    mark('sha');click(373,733,.8);time.sleep(.5);typ(U+'photo-pack.zip',24);time.sleep(.3);click(560,532,.6);time.sleep(.2);paste(good);time.sleep(1.6);click(816,618,.7);time.sleep(8.6)
    assert len(good)==64;mark('bad');cli('add','--name','changed-file.zip','--sha256',good,U+'fonts.zip');time.sleep(6)
    print('BAD',ls(),flush=True);cli('remove',str(ls()[-1]['id']))
    for n in('user-guide.pdf','podcast-episode-12.mp3','wallpapers.png','holiday-video.mp4'):cli('add',U+n)
    time.sleep(14)
    mark('types');click(85,318,.8);time.sleep(1.5);click(85,354,.4);time.sleep(1.3);click(100,426,.5);time.sleep(1.5);click(76,142,.6);time.sleep(.9)
    mark('sort');click(1152,733,.9);time.sleep(.7);click(342,277,.8);time.sleep(3)
    mark('themes');click(442,167,.7);time.sleep(1);click(416,214,.6);time.sleep(2.1);click(355,214,.5);time.sleep(.8);click(617,277,.7);time.sleep(1.6);click(456,277,.6);time.sleep(1.3);click(844,649,.8);time.sleep(3)
    mark('fin')
finally:
    for g in G:g.terminate();g.wait()
    os.write(w,b'q\n');time.sleep(1);cli('stop')
    for p in P:p.poll() is None and p.terminate()
t0=[float(sp.run(['ffprobe','-v','error','-read_intervals','%+#1','-show_entries','packet=pts_time','-of','csv=p=0',f'{S}/raw/{d}.mkv'],capture_output=True,text=True).stdout.split()[0].strip(',')) for d in(1,2)]
json.dump(dict(t0=t0,mk=MK,ev=EV),open(S+'/rec.json','w'));print('DONE',t0,flush=True)
