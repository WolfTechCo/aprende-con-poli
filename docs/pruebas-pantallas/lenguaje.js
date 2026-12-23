/* lenguaje.js: pasa TODO lo que se escribe y se dice en la app (capturas/textos.txt, lo junta voz.js) por LanguageTool, el
   corrector libre que revisa ortografía, género y número («los gomas»), palabras repetidas y mayúsculas (pendiente 34).
   Uso: node lenguaje.js          → junta los textos de nuevo y los revisa (≈ 45 s)
        node lenguaje.js rapido   → usa los textos ya juntados (≈ 15 s)
   Necesita Java y Maven (están en el ambiente de Claude Code). La primera vez baja LanguageTool a capturas/normas (no se sube).
   No lo ve todo: de 13 errores reales de la app encontró 4. Lo de la voz y de la hora lo ven las reglas de voz.js. */
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const CAP = path.join(__dirname, 'capturas'), DIR = path.join(CAP, 'normas', 'lt'), VER = '6.6';
// avisos que no sirven: adivina el año de las fechas (los ejercicios usan el suyo), «31 de junio» (respuesta incorrecta a propósito),
// espacios antes de «?» que vienen de un dibujo, y estilo
const NO = new Set(['ES_DATE_WEEKDAY_CURRENTYEAR', 'MIN_ESTACIONES', 'QUE_TILDE2', 'UPPERCASE_SENTENCE_START', 'NUMBER_DAYS_MONTH', 'INCORRECT_SPACES', 'COMMA_MARCADOR_DISCURSIVO']);
// palabras y frases correctas que el corrector no conoce o entiende mal
const BIEN = /^(ana|poli|autitos?|cincos?|sietes|treses|doses|seises|ositos?|cabritas|am|pm|tri|cuadri|penta|hexa|hepta|octo|cono|cubitos?|udc|astoreca|cd|du|cu|cdu|kg|cm|(cero ){1,2}cero|los dos igual|igual|macarones|sería|\d?[cdu]|\d[cdu])$/i;
if (!fs.existsSync(path.join(DIR, 'jars'))) {
  console.log('Bajando LanguageTool (solo la primera vez)…'); fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, 'pom.xml'), `<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>x</groupId><artifactId>x</artifactId><version>1</version><dependencies><dependency><groupId>org.languagetool</groupId><artifactId>language-es</artifactId><version>${VER}</version></dependency></dependencies></project>`);
  execFileSync('mvn', ['-q', 'dependency:copy-dependencies', '-DoutputDirectory=jars'], { cwd: DIR, stdio: 'ignore' });
}
fs.writeFileSync(path.join(DIR, 'LT.java'), `import org.languagetool.*;import org.languagetool.rules.*;import java.nio.file.*;import java.io.*;
public class LT{public static void main(String[] a)throws Exception{JLanguageTool t=new JLanguageTool(Languages.getLanguageForShortCode("es"));PrintStream o=new PrintStream(System.out,true,"UTF-8");
for(String l:Files.readAllLines(Path.of(a[0])))for(RuleMatch m:t.check(l))o.println(m.getRule().getId()+"\\t"+l.substring(m.getFromPos(),Math.min(l.length(),m.getToPos()))+"\\t"+l+"\\t"+m.getSuggestedReplacements().stream().limit(3).toList());}}`);
const TXT = path.join(CAP, 'textos.txt');
if (!process.argv.includes('rapido') || !fs.existsSync(TXT)) spawnSync('node', [path.join(__dirname, 'voz.js'), 'textos'], { stdio: 'ignore' });
const lineas = [...new Set(fs.readFileSync(TXT, 'utf8').split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2).trim()).filter(Boolean))];
fs.writeFileSync(path.join(DIR, 't.txt'), lineas.join('\n'));
const r = spawnSync('java', ['-cp', 'jars/*', 'LT.java', 't.txt'], { cwd: DIR, encoding: 'utf8', maxBuffer: 1e8 });
if (r.status !== 0) { console.error(r.stderr); process.exit(2); }
const vistos = {};
for (const l of r.stdout.split('\n').filter(Boolean)) { const [id, que, frase, sug] = l.split('\t'); if (NO.has(id) || BIEN.test(que.trim())) continue; const v = vistos[id + '|' + que.toLowerCase()] ||= { id, que, frase, sug, n: 0 }; v.n++; }
const L = Object.values(vistos);
console.log(`Revisadas ${lineas.length} frases distintas.`);
for (const v of L) console.log(`REVISAR ${v.id} «${v.que}» (${v.n}) | ${v.frase.slice(0, 130)} | sugiere ${v.sug}`);
if (!L.length) console.log('ok: el corrector no encontró nada');
process.exitCode = L.length ? 1 : 0;
