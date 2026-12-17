import { useMemo } from 'react'
import * as THREE from 'three'
import { createIslandGeometry, createRockGeometry, groundHeight, scatterOnIsland } from './geometry'

export function Island({ shadows }: { shadows: boolean }) {
  const geometry = useMemo(() => createIslandGeometry(), [])
  const rocks = useMemo(
    () =>
      scatterOnIsland(9, 3.4, [
        { x: 0.18, z: 0.42, r: 1.2 },
        { x: -1.55, z: 1.28, r: 1.15 },
      ]),
    [],
  )
  const rockGeos = useMemo(() => rocks.map((_, index) => createRockGeometry(index + 1.7)), [rocks])

  return (
    <group>
      <mesh geometry={geometry} receiveShadow={shadows} castShadow={shadows}>
        <meshStandardMaterial vertexColors roughness={0.88} metalness={0.04} />
      </mesh>
      <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.4, 32]} />
        <meshBasicMaterial color="#120f22" transparent opacity={0.28} />
      </mesh>
      {rocks.map((rock, index) => (
        <mesh
          key={`${rock.x}-${rock.z}`}
          geometry={rockGeos[index]}
          position={[rock.x, rock.y + 0.08, rock.z]}
          rotation={[rock.r * 0.2, rock.r, rock.r * 0.1]}
          scale={rock.s}
          castShadow={shadows}
          receiveShadow={shadows}
        >
          <meshStandardMaterial color={index % 2 === 0 ? '#6a6274' : '#5a5466'} roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[2.35, groundHeight(2.35, 1.55) + 0.16, 1.55]} rotation={[0.1, 0.6, 0.05]} castShadow={shadows}>
        <dodecahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color="#6e6878" roughness={0.9} />
      </mesh>
      {[
        [-1.1, -1.85, 0.42],
        [0.8, -2.05, 0.5],
        [1.6, -0.4, 0.36],
        [-1.9, -0.7, 0.4],
        [0.2, -2.2, 0.55],
      ].map((rock) => (
        <mesh
          key={rock.join('-')}
          position={[rock[0], -1.15, rock[1]]}
          rotation={[0.4, rock[0], 0.2]}
          castShadow={shadows}
        >
          <coneGeometry args={[rock[2] * 0.42, rock[2] * 1.35, 6]} />
          <meshStandardMaterial color="#4a4558" roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}

export function Grass({ count }: { count: number }) {
  const blades = useMemo(
    () =>
      scatterOnIsland(count, 8.1, [
        { x: 0.18, z: 0.42, r: 0.85 },
        { x: -1.55, z: 1.28, r: 1.05 },
      ]),
    [count],
  )
  const mesh = useMemo(() => {
    const geometry = new THREE.ConeGeometry(0.025, 0.22, 4)
    geometry.translate(0, 0.11, 0)
    const instanced = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: '#5eae62', roughness: 0.8 }),
      blades.length,
    )
    const dummy = new THREE.Object3D()
    blades.forEach((blade, index) => {
      dummy.position.set(blade.x, blade.y, blade.z)
      dummy.rotation.set((blade.s - 1) * 0.3, blade.r, 0)
      dummy.scale.setScalar(0.7 + blade.s * 0.5)
      dummy.updateMatrix()
      instanced.setMatrixAt(index, dummy.matrix)
    })
    instanced.instanceMatrix.needsUpdate = true
    return instanced
  }, [blades])

  return <primitive object={mesh} />
}
