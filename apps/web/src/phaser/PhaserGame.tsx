import { useEffect, useRef } from "react";
import Phaser from "phaser";
import type { PublicGameState } from "@road-party/shared";

type PhaserGameProps = {
  game?: PublicGameState | undefined;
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
      backgroundColor: "#10141f",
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
    this.graphics?.clear();
    this.labels.forEach((label) => label.destroy());
    this.labels = [];

    this.graphics?.fillStyle(0x10141f, 1);
    this.graphics?.fillRect(0, 0, width, height);
    this.graphics?.lineStyle(10, 0x2dd4bf, 1);
    const top = height * 0.24;
    const roadHeight = height * 0.45;
    this.graphics?.strokeRoundedRect(80, top, Math.max(200, width - 160), roadHeight, 28);
    this.graphics?.lineStyle(2, 0xffffff, 0.25);
    for (let i = 1; i < 10; i += 1) {
      const x = 80 + ((width - 160) / 10) * i;
      this.graphics?.lineBetween(x, top + 16, x, top + roadHeight - 16);
    }

    const title = this.add.text(80, 44, "Road Party Game", {
      fontFamily: "Inter, Arial",
      fontSize: "42px",
      color: "#ffffff",
      fontStyle: "bold",
    });
    this.labels.push(title);

    const players = this.state?.players ?? [];
    const target = this.state?.variants.targetDistance ?? 1000;
    players.forEach((player, index) => {
      const laneY = top + 52 + index * Math.max(46, roadHeight / Math.max(players.length, 1));
      const progress = Math.min(1, player.distance / target);
      const x = 95 + progress * Math.max(160, width - 210);
      const color = [0x34d399, 0xf59e0b, 0x60a5fa, 0xf472b6, 0xa78bfa, 0xf87171, 0x22d3ee, 0xfacc15][index % 8] ?? 0x34d399;
      this.graphics?.fillStyle(color, 1);
      this.graphics?.fillRoundedRect(x, laneY, 54, 28, 6);
      const label = this.add.text(90, laneY - 2, `${player.name} · ${player.distance} km`, {
        fontFamily: "Inter, Arial",
        fontSize: "18px",
        color: "#e5e7eb",
      });
      this.labels.push(label);
    });

    if (players.length === 0) {
      const waiting = this.add.text(width / 2, height / 2, "En attente de joueurs", {
        fontFamily: "Inter, Arial",
        fontSize: "28px",
        color: "#cbd5e1",
      });
      waiting.setOrigin(0.5);
      this.labels.push(waiting);
    }
  }
}
