import os,json
s=open('index.tpl.html').read()
M='media/'
def ex(n): return os.path.exists(M+n+'.jpg')
items=[
 (['fun-freelance-poster'],"I don't usually do freelance work (visa restriction). But my new visa lets me, so I made this poster."),
 (['fun-podcast-cover'] if ex('fun-podcast-cover') else ['fun-th-cover'],"Podcast cover art for a podcast I made a few years ago."),
 (['fun-han-river','fun-muggun-moon','fun-velox','fun-nicholas','fun-daily-lama'],"I would like to be an illustrator, but it's hard for me."),
 (['fun-sushi','fun-sushi-box'],"Practicing 3D modeling by making sushi."),
]
out=[]
for names,cap in items:
    have=[n for n in names if ex(n)]
    if have: out.append('[['+','.join('I("%s","")'%n for n in have)+'],'+json.dumps(cap)+']')
s=s.replace('STILLS','['+','.join(out)+']')
open('index.html','w').write(s)
print(len(out),'still groups')
