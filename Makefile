.PHONY: setup run test
setup:
	python3 --version
run:
	python3 -m http.server 8000
test:
	python3 check_site.py
