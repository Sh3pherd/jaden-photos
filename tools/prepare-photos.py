"""Export JPEG web copies, retaining the originals in a separate source folder.
Usage: python tools/prepare-photos.py /path/to/originals /path/to/site
Requires Pillow. Same relative filenames; never writes to the source folder.
"""
from pathlib import Path
from io import BytesIO
import argparse
from PIL import Image, ImageOps, ImageCms
def export(source, dest):
    with Image.open(source) as opened:
        image=ImageOps.exif_transpose(opened)
        icc=opened.info.get("icc_profile")
        if icc:
            try:
                image=ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode="RGB")
            except Exception:
                image=image.convert("RGB")
        else:
            image=image.convert("RGB")
        image.thumbnail((2000,2000),Image.Resampling.LANCZOS)
        # Write only the two ownership fields; do not carry over location/device data.
        exif=Image.Exif()
        exif[315]='Jaden Gorrilla'
        exif[33432]='Copyright Jaden Gorrilla. All rights reserved.'
        dest.parent.mkdir(parents=True,exist_ok=True)
        image.save(dest,format="JPEG",quality=83,optimize=True,progressive=True,exif=exif)
        return image.size
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path);p.add_argument('destination',type=Path);args=p.parse_args()
    if args.source.resolve()==args.destination.resolve() or args.source.resolve() in args.destination.resolve().parents:
        p.error('Choose a separate destination folder.')
    for file in sorted(args.source.rglob('*')):
        if file.is_file() and file.suffix.lower() in ('.jpg','.jpeg'):
            rel=file.relative_to(args.source);print(rel,export(file,args.destination/rel))
if __name__=='__main__':main()
