# Nachgebaute Hilfsmodule

`op3_entropy_test.py` und `zipf_reference.py` sind Nachbauten. Die Originale aus den Projekt-Toolkits lagen am 28.10.2026 nicht vor.

- Ablage zum Ausführen: `<scratch>/entkit/entropy_validation/` bzw. `<scratch>/zipfkit/zipf_validation/` (wie in `metrics.py` erwartet).
- Absicherung: `verify_test1.py` reproduziert alle 400 gespeicherten Einzelwerte aus `results.json` (Test 1) exakt; `freeze2.py` reproduziert mit `wlc_words` den Design-Hash `e4d92f8f…` bytegenau.
- Wenn die Originale wieder verfügbar sind, sollten sie dieselben Werte liefern. Abweichungen wären ein Befund.
