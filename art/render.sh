#!/bin/sh
set -e
mkdir -p art/frames
render() {
  blender -b -t 7 --python-exit-code 1 -P art/studio.py -- "$1" art/frames $(echo "$2")
}
render 728 'win wink'
render 512 'web blink sleep kiss eyes right shut lick clock'
render 576 'tomato splat poke tongue gas clap rum'
render 240 'heart star leg'
