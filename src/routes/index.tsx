import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react';

export const Route = createFileRoute('/')({ component: Home })

const ScreenWidth = 1536
const ScreenHeight = 751

function Home() {
  const [camera, setCamera] = useState({
    offsetX: 0,
    offsetY: 0,
    zoom: 1
  })

  const [objects, setObjects] = useState([
    {
      vector: [40,50],
      worldX: 4,
      worldY: 8,
    }
  ])

  return (
    <main className="relative">
      {objects.map((object, index) => {
        const { vector, worldX, worldY } = object

        return (
          <div key={`objects-${index}`} style={{
            position: "absolute",
            top: worldX,
            left: worldY,
            width: vector[0],
            height: vector[1],
            background: "black"
          }}></div>
        )
      })}
    </main>
  )
}
