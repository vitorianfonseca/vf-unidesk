# Script Python para parsing de PDFs de planos curriculares
# Usa pdfplumber para extrair tabelas e normalizar para staging
# Uso: python parser/parse_pdfs.py <input_dir> <output_csv>

import sys
import os
import pdfplumber
import csv
import re

if len(sys.argv) < 3:
    print("Uso: python parse_pdfs.py <input_dir> <output_csv>")
    sys.exit(1)

input_dir = sys.argv[1]
output_csv = sys.argv[2]

rows = []

for fname in os.listdir(input_dir):
    if not fname.lower().endswith('.pdf'):
        continue
    pdf_path = os.path.join(input_dir, fname)
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            tables = page.extract_tables()
            for table in tables:
                for row in table:
                    # Heurística: procurar linhas com código, nome, ECTS, ano, semestre
                    if row and len(row) >= 4:
                        code = row[0].strip() if row[0] else ''
                        name = row[1].strip() if row[1] else ''
                        ects = row[2].strip() if row[2] else ''
                        year = row[3].strip() if row[3] else ''
                        semester = row[4].strip() if len(row) > 4 and row[4] else ''
                        # Filtros simples para evitar cabeçalhos
                        if re.match(r'^[A-Z0-9\-]+$', code) and len(name) > 2:
                            rows.append({
                                'pdf_file': fname,
                                'subject_code': code,
                                'subject_name': name,
                                'ects': ects,
                                'curricular_year': year,
                                'semester': semester
                            })

with open(output_csv, 'w', newline='') as csvfile:
    fieldnames = ['pdf_file', 'subject_code', 'subject_name', 'ects', 'curricular_year', 'semester']
    writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
    writer.writeheader()
    for row in rows:
        writer.writerow(row)

print(f"Extração concluída. Output: {output_csv}")
