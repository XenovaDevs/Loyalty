/* eslint-disable @next/next/no-img-element -- imagen chica servida por /api/brand */
import {
  Anchor, Apple, Baby, Banana, Beef, Beer, Bike, Book, Brush, Cake, CakeSlice, Camera,
  Candy, Car, Carrot, Cat, ChefHat, Cherry, Citrus, Coffee, Cookie, Croissant, Crown, CupSoda, Dog,
  Donut, Droplet, Drumstick, Dumbbell, Egg, Fish, Flame, Flower, Flower2, Footprints, Fuel,
  Gamepad2, Gem, Gift, Glasses, Grape, Ham, Hammer, Headphones, Heart, IceCreamCone, Leaf,
  Martini, Medal, Moon, Music, Palette, PawPrint, Pill, Pizza, Plane, Popcorn, Rocket,
  Salad, Sandwich, Scissors, Shirt, ShoppingBag, ShoppingCart, Smile, Soup, Sparkles,
  Sprout, Star, Stethoscope, Sun, Tent, ThumbsUp, Trophy, Utensils, Wine, Wrench, Zap,
  type LucideIcon,
} from "lucide-react";
import type { StampIconName, StampLook } from "@/lib/brand";
import { StampMark } from "./stamp-mark";

const ICONS: Record<Exclude<StampIconName, "sello">, LucideIcon> = {
  Coffee, CupSoda, IceCreamCone, Pizza, Croissant, CakeSlice, Cake, Cookie, Donut,
  Candy, Popcorn, Sandwich, Beef, Drumstick, Ham, Fish, Egg, Salad, Soup, Utensils, ChefHat,
  Wine, Beer, Martini, Apple, Cherry, Citrus, Grape, Banana, Carrot, Heart, Star, Sparkles,
  Crown, Gem, Gift, Trophy, Medal, Flower, Flower2, Leaf, Sprout, Sun, Moon, Flame, Zap,
  Droplet, Smile, ThumbsUp, PawPrint, Dog, Cat, Scissors, Brush, Palette, Glasses, Shirt,
  ShoppingBag, ShoppingCart, Dumbbell, Bike, Footprints, Car, Fuel, Wrench, Hammer, Pill,
  Stethoscope, Baby, Book, Music, Headphones, Gamepad2, Camera, Plane, Tent, Anchor, Rocket,
};

/** Ícono de la biblioteca (también para el selector de Ajustes). */
export function StampIconGlyph({ name, className }: { name: StampIconName; className?: string }) {
  if (name === "sello") return <StampMark className={className} />;
  const Icon = ICONS[name] ?? Star;
  return <Icon className={className} strokeWidth={2.2} aria-hidden />;
}

/**
 * Lo que va dentro del sello lleno: ícono, emoji, imagen propia, logo o la
 * inicial del comercio. El color lo hereda (text-on-stamp o el del sello).
 */
export function StampFace({ look, initial }: { look: StampLook; initial: string }) {
  if (look.imageUrl) {
    const cover = look.fit === "cover";
    return (
      <img
        src={look.imageUrl}
        alt=""
        className={
          cover
            ? "absolute inset-0 size-full rounded-[inherit] object-cover"
            : `${look.shape === "none" ? "size-full" : "size-[68%]"} object-contain`
        }
      />
    );
  }
  if (look.kind === "emoji") {
    return (
      <span className="select-none text-[clamp(1rem,7vw,1.9rem)] leading-none" aria-hidden>
        {look.emoji}
      </span>
    );
  }
  if (look.kind === "initial") {
    return (
      <svg viewBox="0 0 24 24" className="size-[62%]" aria-hidden>
        <text
          x="12"
          y="12"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="20"
          fontWeight="700"
          fill="currentColor"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {initial.slice(0, 1)}
        </text>
      </svg>
    );
  }
  return (
    <StampIconGlyph
      name={look.icon}
      className={look.shape === "none" ? "size-[78%]" : "size-1/2 opacity-90"}
    />
  );
}
