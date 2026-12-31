/* Hvilken ret passer til kampen? Bruges på forsiden og i kogebog/. Selve opskrifterne står i kogebog/index.html.
   Hver ret: id, navn og det resultat, den vises med, når man selv vælger den (Uniteds mål først). */
const RETTER=[
 {id:'souffle',navn:tr('Hybris-soufflé'),maal:[2,0]},
 {id:'biksemad',navn:tr('Biksemad fra 1999'),maal:[1,0]},
 {id:'pandekager',navn:tr('Pandekager, der bliver vendt'),maal:[2,2]},
 {id:'kartoffel',navn:tr('Bagt kartoffel à la 0-0'),maal:[0,0]},
 {id:'tudekiks',navn:tr('Tudekiks'),maal:[1,2]},
 {id:'suppe',navn:tr('Forsvarets løgsuppe'),maal:[0,2]},
 {id:'kaerlighed',navn:tr('Brændende kærlighed'),maal:[0,4]}];
function retFor(f,i){const d=f-i;return RETTER.find(r=>r.id===(d>=2?'souffle':d===1?'biksemad':d===0?(f?'pandekager':'kartoffel'):d===-1?'tudekiks':d===-2?'suppe':'kaerlighed'))}
