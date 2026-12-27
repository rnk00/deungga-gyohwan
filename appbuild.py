# app.src.html에 글꼴을 넣어 app.html 한 파일로 만듦
import base64,urllib.request
u='https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2'
d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})).read();print(len(d)//1024,'KB')
s=open('app.src.html',encoding='utf-8').read().replace('@@FONT@@','data:font/woff2;base64,'+base64.b64encode(d).decode())
open('app.html','w',encoding='utf-8').write(s)
