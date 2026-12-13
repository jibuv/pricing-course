#!/bin/sh
# Run the Python tests (course bible and checks). The JavaScript tests run with npm test.
cd "$(dirname "$0")/.." && python3 -m unittest discover -s tests/unit/tools -t . -p "test_*.py"
