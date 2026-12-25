# Le modèle vocal, découpé en quatre fichiers JSON (une chaîne base64 chacun) : seul format servi tel quel à la page.
import base64,json
b=open('build/voix.onnx','rb').read(); n=(len(b)//4//3+1)*3
for i in range(4): open(f'site/voix/poids-{i+1}.json','w').write(json.dumps(base64.b64encode(b[i*n:(i+1)*n]).decode()))
print(len(b),n)
