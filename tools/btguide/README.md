Builds the locked Beauty & Truth (Arithmetic Year 1) data in data/bt/ from the family's own guide PDF.
The guide's text and pages are only ever stored here encrypted (AES-GCM, key from the family code),
because this site is public. The family code is not stored in this repository.
Steps: pdftotext -layout the guide; collect italic runs (Mum's directions) and the page map;
btguide_parse.py -> btguide_build.py -> btguide_lock.py [--pages].
