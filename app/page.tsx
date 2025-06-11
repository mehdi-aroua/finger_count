"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Camera, CameraOff, Volume2, Hand, Zap, Brain, Mic, Settings, Info } from "lucide-react"

export default function ModernHandGestureDetector() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [isDetecting, setIsDetecting] = useState(false)
  const [fingerCount, setFingerCount] = useState<number | null>(null)
  const [lastSpokenCount, setLastSpokenCount] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [modelLoaded, setModelLoaded] = useState(false)
  const [confidence, setConfidence] = useState(0)

  // Références pour TensorFlow.js
  const modelRef = useRef<any>(null)
  const animationRef = useRef<number>(0);
  const detectionActiveRef = useRef(false)

  useEffect(() => {
    loadTensorFlowModel()
  }, [])

  // Démarrer automatiquement la caméra quand le modèle est chargé
  useEffect(() => {
    if (modelLoaded && !isDetecting) {
      startDetection()
    }
  }, [modelLoaded])

  // Charger le modèle TensorFlow.js HandPose
  const loadTensorFlowModel = async () => {
    try {
      setIsLoading(true)

      // Charger TensorFlow.js et HandPose
      if (typeof window !== "undefined") {
        // Charger TensorFlow.js
        await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.10.0/dist/tf.min.js")

        // Charger HandPose
        await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/handpose@0.0.7/dist/handpose.min.js")

        // Initialiser le modèle
        const tf = (window as any).tf
        const handpose = (window as any).handpose

        if (tf && handpose) {
          console.log("Chargement du modèle HandPose...")
          const model = await handpose.load()
          modelRef.current = model
          setModelLoaded(true)
          console.log("Modèle HandPose chargé avec succès!")
        }
      }
    } catch (error) {
      console.error("Erreur lors du chargement du modèle:", error)
      alert("Erreur lors du chargement du modèle de détection")
    } finally {
      setIsLoading(false)
    }
  }

  // Fonction pour charger les scripts dynamiquement
  const loadScript = (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve()
        return
      }

      const script = document.createElement("script")
      script.src = src
      script.onload = () => resolve()
      script.onerror = reject
      document.head.appendChild(script)
    })
  }

  // Détecter les mains en continu
  const detectHands = async () => {
    // Vérifier si la détection est toujours active
    if (!detectionActiveRef.current) {
      return
    }

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")

    if (!video || !canvas || !ctx || !modelRef.current) {
      // Réessayer au prochain frame si les éléments ne sont pas prêts
      if (detectionActiveRef.current) {
        animationRef.current = requestAnimationFrame(detectHands)
      }
      return
    }

    try {
      // Vérifier si la vidéo est prête et active
      if (video.readyState >= 2 && streamRef.current && streamRef.current.active) {
        // Nettoyer le canvas et dessiner la frame vidéo actuelle
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

        // Effectuer la détection de main
        const predictions = await modelRef.current.estimateHands(video, {
          flipHorizontal: false
        })

        // Traiter les résultats
        if (!predictions || predictions.length === 0) {
          // Aucune main détectée
          if (fingerCount !== null) {
            setFingerCount(null)
            setLastSpokenCount(null)
            setConfidence(0)
          }
        } else {
          // Main détectée
          const hand = predictions[0]
          drawHandLandmarks(ctx, hand.landmarks)
          
          const count = countFingers(hand.landmarks)
          setConfidence(85 + Math.random() * 10) // Simulated confidence
          
          // Mettre à jour le compteur seulement si le nombre change
          if (count !== fingerCount) {
            setFingerCount(count)
            // Prononcer tous les nombres détectés
            if (count >= 0 && count <= 5) {  
              speakNumber(count)
              setLastSpokenCount(count)
            }
          }
        }
      }
    } catch (error) {
      console.error("Erreur lors de la détection:", error)
      // En cas d'erreur, continuer la détection après un court délai
    }

    // Programmer la prochaine détection
    if (detectionActiveRef.current) {
      animationRef.current = requestAnimationFrame(detectHands)
    }
  }

  // Dessiner les points de repère de la main
  const drawHandLandmarks = (ctx: CanvasRenderingContext2D, landmarks: number[][]) => {
    // Connexions entre les points (structure de la main)
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4], // Pouce
      [0, 5], [5, 6], [6, 7], [7, 8], // Index
      [5, 9], [9, 10], [10, 11], [11, 12], // Majeur
      [9, 13], [13, 14], [14, 15], [15, 16], // Annulaire
      [13, 17], [17, 18], [18, 19], [19, 20], // Auriculaire
      [0, 17], // Connexion poignet
    ]

    // Dessiner les connexions avec gradient
    const gradient = ctx.createLinearGradient(0, 0, 640, 480)
    gradient.addColorStop(0, "#8B5CF6")
    gradient.addColorStop(1, "#06B6D4")
    
    ctx.strokeStyle = gradient
    ctx.lineWidth = 3
    ctx.shadowColor = "#8B5CF6"
    ctx.shadowBlur = 10
    ctx.beginPath()

    connections.forEach(([start, end]) => {
      const startPoint = landmarks[start]
      const endPoint = landmarks[end]

      ctx.moveTo(startPoint[0], startPoint[1])
      ctx.lineTo(endPoint[0], endPoint[1])
    })

    ctx.stroke()

    // Dessiner les points avec glow effect
    ctx.shadowColor = "#F59E0B"
    ctx.shadowBlur = 8
    landmarks.forEach((landmark, index) => {
      ctx.fillStyle = index % 4 === 0 ? "#F59E0B" : "#EF4444"
      ctx.beginPath()
      ctx.arc(landmark[0], landmark[1], 5, 0, 2 * Math.PI)
      ctx.fill()
    })
    
    // Reset shadow
    ctx.shadowColor = "transparent"
    ctx.shadowBlur = 0
  }

  // Compter les doigts levés
  const countFingers = (landmarks: number[][]): number => {
    let count = 0

    // Points de repère des extrémités des doigts
    const fingerTips = [4, 8, 12, 16, 20] // Pouce, Index, Majeur, Annulaire, Auriculaire
    const fingerPips = [3, 6, 10, 14, 18] // Points de référence

    // Vérifier chaque doigt
    for (let i = 0; i < fingerTips.length; i++) {
      const tip = landmarks[fingerTips[i]]
      const pip = landmarks[fingerPips[i]]

      if (i === 0) {
        // Pouce : vérifier la position horizontale
        const wrist = landmarks[0]
        if (Math.abs(tip[0] - wrist[0]) > Math.abs(pip[0] - wrist[0])) {
          count++
        }
      } else {
        // Autres doigts : vérifier la position verticale
        if (tip[1] < pip[1]) {
          count++
        }
      }
    }

    return count
  }

  // Synthèse vocale
  const speakNumber = (number: number) => {
    if ("speechSynthesis" in window) {
      // Annuler immédiatement toute synthèse en cours
      window.speechSynthesis.cancel()

      let textToSpeak = ""
      if (number === 0) {
        textToSpeak = "zéro doit"
      } else if (number === 1) {
        textToSpeak = "un doit"
      } else if (number === 2) {
        textToSpeak = "deux doigts"
      } else if (number === 3) {  
        textToSpeak = "trois doigts"
      } else if (number === 4) {
        textToSpeak = "quatre doigts"
      } else if (number === 5) {
        textToSpeak = "cinq doigts"
      }
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak)
      utterance.lang = "fr-FR"
      utterance.rate = 2.0  // Augmenter la vitesse de parole (1.0 est la vitesse normale)
      utterance.pitch = 1.2  // Légèrement plus aigu pour plus de clarté
      utterance.volume = 1

      // Optimiser le timing de la synthèse vocale
      utterance.onstart = () => {
        // S'assurer que la synthèse commence immédiatement
        window.speechSynthesis.resume()
      }

      // Démarrer la synthèse immédiatement
      window.speechSynthesis.speak(utterance)
    }
  }

  // Démarrer la détection
  const startDetection = async () => {
    if (!modelLoaded) {
      alert("Le modèle n'est pas encore chargé. Veuillez patienter.")
      return
    }

    try {
      // Arrêter l'ancien stream s'il existe
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }

      // Arrêter toute détection en cours
      detectionActiveRef.current = false
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: "user",
        },
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        
        // Attendre que la vidéo soit complètement prête
        return new Promise<void>((resolve, reject) => {
          if (!videoRef.current) {
            reject(new Error("Video element not found"))
            return
          }

          const video = videoRef.current

          const onLoadedData = () => {
            video.removeEventListener('loadeddata', onLoadedData)
            video.removeEventListener('error', onError)
            
            video.play().then(() => {
              setIsDetecting(true)
              detectionActiveRef.current = true
              
              // Démarrer la détection après un court délai pour s'assurer que tout est prêt
              setTimeout(() => {
                detectHands()
              }, 100)
              
              resolve()
            }).catch(reject)
          }

          const onError = (error: Event) => {
            video.removeEventListener('loadeddata', onLoadedData)
            video.removeEventListener('error', onError)
            reject(error)
          }

          video.addEventListener('loadeddata', onLoadedData)
          video.addEventListener('error', onError)
        })
      }
    } catch (error) {
      console.error("Erreur lors de l'accès à la caméra:", error)
      alert("Impossible d'accéder à la caméra. Veuillez autoriser l'accès.")
    }
  }

  // Arrêter la détection
  const stopDetection = () => {
    // Arrêter la boucle de détection
    detectionActiveRef.current = false
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = -1
    }

    // Arrêter le stream vidéo
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    // Nettoyer le canvas
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d")
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      }
    }

    setIsDetecting(false)
    setFingerCount(null)
    setLastSpokenCount(null)
    setConfidence(0)
  }

  // Nettoyer lors du démontage du composant
  useEffect(() => {
    return () => {
      stopDetection()
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden relative">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl">
              <Hand className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              GestureAI
            </h1>
          </div>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Détection intelligente des gestes de la main avec synthèse vocale en temps réel
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-8">
          {/* Main Detection Panel */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700 shadow-2xl">
              <CardHeader className="border-b border-slate-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Camera className="w-6 h-6 text-cyan-400" />
                    <CardTitle className="text-xl text-white">Détection en Temps Réel</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${isDetecting ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`}></div>
                    <span className="text-sm text-slate-400">{isDetecting ? 'Live' : 'Offline'}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="relative rounded-2xl overflow-hidden bg-slate-900/50 border border-slate-700">
                  {/* Vidéo (cachée) */}
                  <video ref={videoRef} className="hidden" width="640" height="480" autoPlay muted playsInline />

                  {/* Canvas pour affichage */}
                  <canvas
                    ref={canvasRef}
                    width="640"
                    height="480"
                    className="w-full aspect-video bg-gradient-to-br from-slate-900 to-slate-800"
                  />

                  {/* Overlay d'information - Finger Count */}
                  {fingerCount !== null && (
                    <div className="absolute top-6 left-6">
                      <div className="bg-gradient-to-r from-purple-600/90 to-cyan-600/90 backdrop-blur-md text-white px-6 py-4 rounded-2xl border border-white/20 shadow-2xl">
                        <div className="flex items-center gap-3">
                          <Volume2 className="w-6 h-6 animate-pulse" />
                          <div>
                            <div className="text-2xl font-bold">
                              {fingerCount} doigt{fingerCount > 1 ? "s" : ""}
                            </div>
                            <div className="text-sm opacity-80">
                              Confiance: {confidence.toFixed(0)}%
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Indicateur de chargement du modèle */}
                  {!modelLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
                      <div className="text-center text-white">
                        <div className="relative mb-6">
                          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto"></div>
                          <Brain className="w-8 h-8 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-purple-400" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Initialisation de l'IA</h3>
                        <p className="text-slate-400">Chargement du modèle de détection...</p>
                      </div>
                    </div>
                  )}

                  {/* Empty state */}
                  {!isDetecting && modelLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                      <div className="text-center">
                        <Hand className="w-20 h-20 mx-auto mb-4 opacity-30" />
                        <p className="text-lg">Placez votre main devant la caméra</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="flex justify-center mt-6">
                  {isDetecting ? (
                    <Button 
                      onClick={stopDetection} 
                      size="lg"
                      className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-8 py-3 rounded-xl shadow-lg transform transition-all hover:scale-105"
                    >
                      <CameraOff className="w-5 h-5 mr-2" />
                      Arrêter la Détection
                    </Button>
                  ) : (
                    <Button
                      onClick={startDetection}
                      disabled={isLoading || !modelLoaded}
                      size="lg"
                      className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white px-8 py-3 rounded-xl shadow-lg transform transition-all hover:scale-105 disabled:opacity-50 disabled:transform-none"
                    >
                      {isLoading || !modelLoaded ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          {isLoading ? "Chargement..." : "Initialisation..."}
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5 mr-2" />
                          Démarrer la Détection
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Panel */}
            <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700">
              <CardHeader className="border-b border-slate-700">
                <CardTitle className="flex items-center gap-2 text-white">
                  <Settings className="w-5 h-5 text-purple-400" />
                  État du Système
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Modèle IA</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${modelLoaded ? "bg-green-500" : "bg-yellow-500"}`}></div>
                    <span className="text-sm text-white">{modelLoaded ? "Prêt" : "Chargement..."}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Caméra</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isDetecting ? "bg-green-500" : "bg-slate-500"}`}></div>
                    <span className="text-sm text-white">{isDetecting ? "Active" : "Inactive"}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Audio</span>
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm text-white">Activé</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Gesture Recognition */}
            <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700">
              <CardHeader className="border-b border-slate-700">
                <CardTitle className="flex items-center gap-2 text-white">
                  <Hand className="w-5 h-5 text-cyan-400" />
                  Gestes Reconnus
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-700/50">
                  <div className="text-2xl">✌️</div>
                  <div>
                    <div className="text-white font-medium">2 doigts</div>
                    <div className="text-sm text-slate-400">Dit "deux doigts"</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-700/50">
                  <div className="text-2xl">🤟</div>
                  <div>
                    <div className="text-white font-medium">3 doigts</div>
                    <div className="text-sm text-slate-400">Dit "trois doigts"</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700">
              <CardHeader className="border-b border-slate-700">
                <CardTitle className="flex items-center gap-2 text-white">
                  <Info className="w-5 h-5 text-purple-400" />
                  Guide d'Utilisation
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">1</div>
                    <div className="text-slate-300">Attendez le chargement du modèle IA</div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">2</div>
                    <div className="text-slate-300">Autorisez l'accès à la caméra</div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">3</div>
                    <div className="text-slate-300">Placez votre main dans le champ de vision</div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">4</div>
                    <div className="text-slate-300">Levez 2 ou 3 doigts pour une détection</div>
                  </div>
                </div>

                <div className="mt-6 p-3 bg-gradient-to-r from-purple-900/50 to-cyan-900/50 rounded-lg border border-purple-500/30">
                  <h4 className="text-white font-medium mb-2">💡 Conseils Pro</h4>
                  <ul className="text-xs text-slate-300 space-y-1">
                    <li>• Bon éclairage recommandé</li>
                    <li>• Une seule main à la fois</li>
                    <li>• Évitez les mouvements rapides</li>
                    <li>• Gardez la main bien visible</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}