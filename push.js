const { execSync } = require('child_process');
try {
  console.log(execSync('git init').toString());
  console.log(execSync('git add .').toString());
  console.log(execSync('git commit -m "Initial commit"').toString());
  console.log(execSync('git branch -M main').toString());
  console.log(execSync('git remote add origin https://github.com/munchmallow66-sudo/roomonline.git').toString());
  console.log(execSync('git push -u origin main').toString());
  console.log("SUCCESS");
} catch (e) {
  console.error("ERROR:", e.message);
  if (e.stdout) console.error("STDOUT:", e.stdout.toString());
  if (e.stderr) console.error("STDERR:", e.stderr.toString());
}
