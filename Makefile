.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara117 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara117 demo

grafico:
	./bin/ara117 grafico > assets/grafico.svg

serve:
	./bin/ara117 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara117 grafico > /tmp/ara117-grafico-check.svg
	diff assets/grafico.svg /tmp/ara117-grafico-check.svg
	./bin/ara117 demo > /dev/null
	./bin/ara117 analisar exemplo/permissoes.json > /dev/null

clean:
	rm -rf node_modules dist
