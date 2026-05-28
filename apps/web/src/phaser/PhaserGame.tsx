import { useEffect, useRef } from "react";
import Phaser from "phaser";
import type { PublicGameState } from "@road-party/shared";
import { phaseLabel, uiText } from "../i18n/fr";

type PhaserGameProps = {
  game?: PublicGameState | undefined;
};

type Point = {
  x: number;
  y: number;
};

export function PhaserGame({ game }: PhaserGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<BoardScene | null>(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;
    const scene = new BoardScene();
    sceneRef.current = scene;
    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      backgroundColor: "#050914",
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      },
      scene,
    });
    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setState(game);
  }, [game]);

  return <div ref={containerRef} className="h-full min-h-screen w-full" />;
}

class BoardScene extends Phaser.Scene {
  private state: PublicGameState | undefined;
  private graphics?: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.Text[] = [];

  constructor() {
    super("board");
  }

  create() {
    this.graphics = this.add.graphics();
    this.renderBoard();
    this.scale.on("resize", () => this.renderBoard());
  }

  setState(state?: PublicGameState) {
    this.state = state;
    if (this.graphics) this.renderBoard();
  }

  private renderBoard() {
    const width = this.scale.width;
    const height = this.scale.height;
    const g = this.graphics;
    if (!g) return;

    g.clear();
    this.labels.forEach((label) => label.destroy());
    this.labels = [];

    this.drawTable(g, width, height);
    this.drawHeader(width, height);
    this.drawTrack(g, width, height);
    this.drawPawns(g, width, height);

    if ((this.state?.players ?? []).length === 0) {
      const waiting = this.add.text(width / 2, height * 0.56, uiText.waitingPlayers, {
        fontFamily: "Inter, Arial",
        fontSize: "30px",
        color: "#8eb8ff",
        fontStyle: "bold",
      });
      waiting.setOrigin(0.5);
      this.labels.push(waiting);
    }
  }

  private drawTable(g: Phaser.GameObjects.Graphics, width: number, height: number) {
    g.fillStyle(0x050914, 1);
    g.fillRect(0, 0, width, height);
    g.fillStyle(0x081426, 1);
    g.fillRoundedRect(28, 28, width - 56, height - 56, 28);
    g.lineStyle(4, 0x00d5ff, 0.8);
    g.strokeRoundedRect(28, 28, width - 56, height - 56, 28);
    g.fillStyle(0x0d1830, 0.78);
    g.fillRoundedRect(48, 48, width - 96, height - 96, 22);
    g.lineStyle(1, 0x2b7cff, 0.2);
    for (let x = 72; x < width - 72; x += 56) g.lineBetween(x, 52, x + 120, height - 52);
  }

  private drawHeader(width: number, height: number) {
    const title = this.add.text(72, 52, "DeadLine", {
      fontFamily: "Inter, Arial",
      fontSize: `${Math.max(34, Math.min(54, width * 0.045))}px`,
      color: "#ffffff",
      fontStyle: "bold",
    });
    const subtitle = this.add.text(74, 108, uiText.slogan, {
      fontFamily: "Inter, Arial",
      fontSize: "20px",
      color: "#7cff2f",
      fontStyle: "bold",
    });
    const phase = this.add.text(width - 72, 70, phaseLabel[this.state?.phase ?? "lobby"], {
      fontFamily: "Inter, Arial",
      fontSize: "18px",
      color: "#00d5ff",
      fontStyle: "bold",
      align: "right",
    });
    phase.setOrigin(1, 0);
    this.labels.push(title, subtitle, phase);

    if (height < 620) {
      subtitle.setVisible(false);
    }
  }

  private drawTrack(g: Phaser.GameObjects.Graphics, width: number, height: number) {
    const topY = Math.max(148, height * 0.22);
    const bottomY = height - 98;
    const leftTop = width * 0.22;
    const rightTop = width * 0.78;
    const leftBottom = 82;
    const rightBottom = width - 82;

    g.fillStyle(0x101a31, 1);
    g.fillTriangle(leftTop, topY, rightTop, topY, rightBottom, bottomY);
    g.fillTriangle(leftTop, topY, rightBottom, bottomY, leftBottom, bottomY);

    g.lineStyle(10, 0x00d5ff, 0.25);
    g.strokePoints(
      [
        { x: leftTop, y: topY },
        { x: rightTop, y: topY },
        { x: rightBottom, y: bottomY },
        { x: leftBottom, y: bottomY },
        { x: leftTop, y: topY },
      ],
      true,
    );

    for (let step = 0; step <= 10; step += 1) {
      const t = step / 10;
      const left = this.interpolate({ x: leftBottom, y: bottomY }, { x: leftTop, y: topY }, t);
      const right = this.interpolate({ x: rightBottom, y: bottomY }, { x: rightTop, y: topY }, t);
      g.lineStyle(step === 10 ? 4 : 2, step === 10 ? 0x7cff2f : 0x00d5ff, step === 10 ? 1 : 0.42);
      g.lineBetween(left.x, left.y, right.x, right.y);

      if (step > 0 && step < 10) {
        const mark = this.add.text(left.x - 18, left.y - 9, `${step * 100}`, {
          fontFamily: "Inter, Arial",
          fontSize: "13px",
          color: "#8eb8ff",
          fontStyle: "bold",
        });
        mark.setOrigin(1, 0.5);
        this.labels.push(mark);
      }
    }

    const lanes = Math.max(2, this.state?.players.length ?? 4);
    for (let lane = 1; lane < lanes; lane += 1) {
      const ratio = lane / lanes;
      const bottom = this.interpolate({ x: leftBottom, y: bottomY }, { x: rightBottom, y: bottomY }, ratio);
      const top = this.interpolate({ x: leftTop, y: topY }, { x: rightTop, y: topY }, ratio);
      g.lineStyle(2, 0x2b7cff, 0.48);
      g.lineBetween(bottom.x, bottom.y, top.x, top.y);
    }

    this.drawFinishLine(g, rightTop, topY, rightBottom, bottomY);
  }

  private drawFinishLine(g: Phaser.GameObjects.Graphics, rightTop: number, topY: number, rightBottom: number, bottomY: number) {
    const cells = 8;
    for (let index = 0; index < cells; index += 1) {
      const t0 = index / cells;
      const t1 = (index + 1) / cells;
      const a = this.interpolate({ x: rightBottom - 42, y: bottomY }, { x: rightTop - 14, y: topY }, t0);
      const b = this.interpolate({ x: rightBottom, y: bottomY }, { x: rightTop, y: topY }, t0);
      const c = this.interpolate({ x: rightBottom, y: bottomY }, { x: rightTop, y: topY }, t1);
      const d = this.interpolate({ x: rightBottom - 42, y: bottomY }, { x: rightTop - 14, y: topY }, t1);
      g.fillStyle(index % 2 === 0 ? 0xffffff : 0x050914, 1);
      g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
      g.fillTriangle(a.x, a.y, c.x, c.y, d.x, d.y);
    }
  }

  private drawPawns(g: Phaser.GameObjects.Graphics, width: number, height: number) {
    const players = this.state?.players ?? [];
    const target = this.state?.variants.targetDistance ?? 1000;
    const colors = [0x00d5ff, 0xff3d2e, 0x7cff2f, 0xffd447, 0xff4fd8, 0x8b5cff, 0x00ffaa, 0xff8c1a];
    const lanes = Math.max(2, players.length);

    players.forEach((player, index) => {
      const progress = Math.min(1, player.distance / target);
      const laneRatio = (index + 0.5) / lanes;
      const position = this.boardPoint(width, height, progress, laneRatio);
      const scale = 0.72 + progress * 0.72;
      const color = colors[index % colors.length] ?? 0x2f8f5b;

      g.fillStyle(0x000000, 0.4);
      g.fillEllipse(position.x + 10 * scale, position.y + 18 * scale, 48 * scale, 18 * scale);
      g.fillStyle(color, 1);
      g.fillRoundedRect(position.x - 16 * scale, position.y - 24 * scale, 32 * scale, 42 * scale, 9 * scale);
      g.fillStyle(0xffffff, 0.35);
      g.fillEllipse(position.x, position.y - 24 * scale, 33 * scale, 15 * scale);
      g.fillStyle(color, 0.72);
      g.fillEllipse(position.x, position.y + 18 * scale, 32 * scale, 12 * scale);
      g.lineStyle(3 * scale, 0xffffff, 0.55);
      g.strokeEllipse(position.x, position.y - 24 * scale, 33 * scale, 15 * scale);

      const name = this.add.text(position.x, position.y - 52 * scale, player.name, {
        fontFamily: "Inter, Arial",
        fontSize: `${Math.max(12, 15 * scale)}px`,
        color: "#ffffff",
        fontStyle: "bold",
        backgroundColor: "#081426dd",
        padding: { left: 6, right: 6, top: 3, bottom: 3 },
      });
      name.setOrigin(0.5, 1);
      const distance = this.add.text(position.x, position.y + 29 * scale, `${player.distance} km`, {
        fontFamily: "Inter, Arial",
        fontSize: `${Math.max(11, 13 * scale)}px`,
        color: "#ffffff",
        fontStyle: "bold",
      });
      distance.setOrigin(0.5, 0);
      this.labels.push(name, distance);
    });
  }

  private boardPoint(width: number, height: number, progress: number, laneRatio: number): Point {
    const topY = Math.max(148, height * 0.22);
    const bottomY = height - 98;
    const leftTop = width * 0.22;
    const rightTop = width * 0.78;
    const leftBottom = 82;
    const rightBottom = width - 82;
    const yT = 1 - progress;
    const left = this.interpolate({ x: leftBottom, y: bottomY }, { x: leftTop, y: topY }, progress);
    const right = this.interpolate({ x: rightBottom, y: bottomY }, { x: rightTop, y: topY }, progress);
    const curvedLane = Phaser.Math.Clamp(laneRatio + Math.sin(yT * Math.PI) * 0.025, 0.05, 0.95);
    return this.interpolate(left, right, curvedLane);
  }

  private interpolate(start: Point, end: Point, ratio: number): Point {
    return {
      x: start.x + (end.x - start.x) * ratio,
      y: start.y + (end.y - start.y) * ratio,
    };
  }
}
