import { describe, expect, it } from "vitest";
import { Container, Graphics } from "pixi.js";
import { transientDisplayDestroyOptions } from "./renderWorld.js";

describe("transientDisplayDestroyOptions", () => {
  it("frees the GraphicsContext of nested per-frame Graphics", () => {
    const parent = new Container();
    const graphics = new Graphics();
    graphics.circle(0, 0, 4).fill(0xffffff);
    parent.addChild(graphics);
    const context = graphics.context;

    parent.destroy(transientDisplayDestroyOptions);

    // Older Pixi v8 releases kept the owned context alive for option-object destroys unless `context: true`
    // was set, which leaked several MB of geometry per second in the render loop.
    expect(context.destroyed).toBe(true);
  });

  it("also frees owned contexts when the context flag is omitted", () => {
    const parent = new Container();
    const graphics = new Graphics();
    graphics.circle(0, 0, 4).fill(0xffffff);
    parent.addChild(graphics);
    const context = graphics.context;

    parent.destroy({ children: true, texture: false, textureSource: false });

    // Pixi 8.17 left this context alive; 8.24 frees it. If this fails, the leak is back in Pixi and any
    // destroy call that omits `context: true` needs checking.
    expect(context.destroyed).toBe(true);
  });
});
