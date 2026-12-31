from ctypes import *
import subprocess,json
z=CDLL('libzbar.so.0')
def sig(name,out,*args):
 f=getattr(z,'zbar_'+name);f.argtypes=args;f.restype=out;return f
ptr=c_void_p
scanner=sig('image_scanner_create',ptr)()
for url in ['https://raw.githubusercontent.com/sardarbekzhakenov/english-song-3d-studio/main/media/lake.mp3','https://example.org/lesson/1','https://example.org/көл?x=1&song=2','https://example.org/'+'a'*650]:
 js=open('vendor/qr.js').read()+'\n'+open('model.js').read()+'\nconst href=link('+json.dumps(url)+');console.log(JSON.stringify([href,qrMatrix(href)]))'
 href,m=json.loads(subprocess.check_output(['node','-e',js]))
 n=(len(m)+8)*6
 raw=bytes(0 if 4<=i//6<len(m)+4 and 4<=j//6<len(m)+4 and m[i//6-4][j//6-4] else 255 for i in range(n) for j in range(n))
 img=sig('image_create',ptr)()
 sig('image_set_format',None,ptr,c_ulong)(img,int.from_bytes(b'Y800','little'))
 sig('image_set_size',None,ptr,c_uint,c_uint)(img,n,n)
 sig('image_set_data',None,ptr,c_char_p,c_ulong,ptr)(img,raw,len(raw),None)
 assert sig('scan_image',c_int,ptr,ptr)(scanner,img)>0
 sym=sig('image_first_symbol',ptr,ptr)(img)
 assert sig('symbol_get_data',c_char_p,ptr)(sym).decode()==href
 print('ZBar verified',len(href),'bytes')
