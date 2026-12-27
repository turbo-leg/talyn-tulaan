import subprocess,sys,numpy as np,cv2
fs=[round(float(x)*30) for x in sys.argv[1].split(',')]; W=int(sys.argv[2]); cols=int(sys.argv[3]); H=W*9//16; o=[]
import time; t=time.time()
for f in fs:
    d=subprocess.run(['./r',str(f),str(f+1),'1',str(W),'4'],capture_output=True).stdout; a=np.frombuffer(d,'u1').reshape(H,W,3)[...,::-1].copy(); cv2.putText(a,f'{f/30:.2f}',(8,22),0,.6,(0,255,255),1); o.append(a)
while len(o)%cols: o.append(np.zeros_like(o[0]))
cv2.imwrite('sheet.jpg',np.vstack([np.hstack(o[i:i+cols]) for i in range(0,len(o),cols)]),[1,92]); print(round((time.time()-t)/len(fs),2),'s a frame')
