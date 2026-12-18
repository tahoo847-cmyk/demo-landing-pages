import Image from "next/image";
import ControllerArt from "./ControllerArt";
import type { Variant } from "@/lib/products";
export default function ProductImage({ variant, photo = true, className = "" }: { variant: Variant; photo?: boolean; className?: string }) {
  if (photo && variant.image)
    return <Image src={variant.image} alt={variant.name} fill sizes="(max-width:768px) 100vw, 33vw" className={`object-cover ${className}`} />;
  return <ControllerArt body={variant.body} accent={variant.accent} stick={variant.stick} className={`absolute inset-0 m-auto h-[78%] w-[78%] ${className}`} />;
}
