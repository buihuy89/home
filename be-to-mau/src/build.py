import re
r=lambda f:open(f).read()
html=r('index.src.html')
art='\n'.join(r(f) for f in ['art_helpers.js','art1.js','art2.js','art3.js','art4.js','art5.js','art6.js','art7.js','art8.js'])
html=html.replace('/*CSS*/',r('style.css')).replace('/*ART*/',art).replace('/*APP*/',r('app.js'))
open('index.html','w').write(html)
print(len(html))

off=html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n','').replace('<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&display=swap" rel="stylesheet">\n','')
off=off.replace('<style>','<style>\n'+open('fonts/baloo_min.css').read(),1)
assert 'googleapis' not in off
open('offline.html','w').write(off)
print('offline',len(off))
