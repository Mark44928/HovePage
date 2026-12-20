.PHONY: check start

check:
	node --check js/app.js
	node --check sw.js
	python3 -c "import json; json.load(open('manifest.webmanifest')); print('manifest: OK')"
	python3 -c "from html.parser import HTMLParser; p=HTMLParser(); p.feed(open('index.html').read()); print('html parse: OK')"
	node tests/test_static.mjs

start:
	python3 -m http.server 8080
