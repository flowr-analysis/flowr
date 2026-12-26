#!/usr/bin/env bash
# Usage: macos-verdict.sh <arm64 result> <intel result>, each the outcome of the tests or "no-runner"
# Prints "passed" if a macOS leg passed, "no-runner" if GitHub abandoned both legs for lack of a runner, and
# "failed" otherwise. A leg that started and then timed out or was cancelled counts as failed.
set -euo pipefail

arm64="$1" intel="$2"

if [ "$arm64" = success ] || [ "$intel" = success ]; then
  echo passed
elif [ "$arm64" = no-runner ] && [ "$intel" = no-runner ]; then
  echo "::warning::No macOS runner was acquired for either the arm64 or the intel leg, so this run did not test macOS" >&2
  echo no-runner
else
  echo "::error::The macOS tests failed (arm64: $arm64, intel: $intel)" >&2
  echo failed
fi
