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
      backgroundColor: "#f8f3e8",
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

    this.graphics?.fillStyle(0xf8f3e8, 1);
    this.graphics?.fillRect(0, 0, width, height);
    this.graphics?.lineStyle(12, 0x6d563c, 1);
    const top = height * 0.24;
    const roadHeight = height * 0.45;
    this.graphics?.strokeRoundedRect(80, top, Math.max(200, width - 160), roadHeight, 28);
    this.graphics?.lineStyle(2, 0xfff8ea, 0.8);
    for (let i = 1; i < 10; i += 1) {
      const x = 80 + ((width - 160) / 10) * i;
      this.graphics?.lineBetween(x, top + 16, x, top + roadHeight - 16);
    }

    const title = this.add.text(80, 38, "DeadLine", {
      fontFamily: "Inter, Arial",
      fontSize: "42px",
      color: "#3b2a1b",
      fontStyle: "bold",
    });
    const subtitle = this.add.text(82, 88, "Only one reaches the finish line.", {
      fontFamily: "Inter, Arial",
      fontSize: "20px",
      color: "#d56b1f",
      fontStyle: "bold",
    });
    this.labels.push(title, subtitle);

    const players = this.state?.players ?? [];
    const target = this.state?.variants.targetDistance ?? 1000;
    players.forEach((player, index) => {
      const laneY = top + 52 + index * Math.max(46, roadHeight / Math.max(players.length, 1));
      const progress = Math.min(1, player.distance / target);
      const x = 95 + progress * Math.max(160, width - 210);
      const color = [0x2f8f5b, 0xd99b2b, 0x287ea2, 0xd95d4f, 0x7650a5, 0xe97964, 0x5aa8c9, 0xe5b444][
        index % 8
      ] ?? 0x2f8f5b;
      this.graphics?.fillStyle(color, 1);
      this.graphics?.fillRoundedRect(x, laneY, 54, 28, 6);
      const label = this.add.text(90, laneY - 2, `${player.name} - ${player.distance} km`, {
        fontFamily: "Inter, Arial",
        fontSize: "18px",
        color: "#3b2a1b",
      });
      this.labels.push(label);
    });

    if (players.length === 0) {
      const waiting = this.add.text(width / 2, height / 2, "En attente de joueurs", {
        fontFamily: "Inter, Arial",
        fontSize: "28px",
        color: "#6d563c",
      });
      waiting.setOrigin(0.5);
      this.labels.push(waiting);
    }
  }
}
