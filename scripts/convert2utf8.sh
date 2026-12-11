#!/usr/bin/env bash

# Converts all files in the given folder to utf-8 (xmlparsedata can not read other encodings)

if [ $# -ne 1 ]; then
    echo "Usage: $0 <root-folder>"
    exit 1
fi

find "$1" -type f -exec sh -c '
  file="$1"
  echo "@$file"
  if ! iconv -f utf-8 -t utf-8 "$file" >/dev/null 2>&1; then
    echo "Processing $file"
    charset="$(file -bi "$file" | sed "s/.*charset=\([^;]*\).*/\1/")"
    iconv -f ${charset} -t utf-8 "$file" > "${file}.tmp"
    mv "${file}.tmp" "$file"
  fi
' shell "{}" \;
