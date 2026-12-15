.PHONY: setup run test
setup:
	python3 -m pip install "PyMuPDF>=1.26,<3"
run:
	python3 -m http.server 8000
test:
	python3 check_site.py
