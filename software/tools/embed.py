import sys
html = open(sys.argv[1], encoding="utf-8").read()
assert ')HTML"' not in html
open(sys.argv[2], "w", encoding="utf-8").write('#pragma once\nconst char PAGE_HTML[] PROGMEM = R"HTML(' + html + ')HTML";\n')
