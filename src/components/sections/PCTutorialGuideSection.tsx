import React, { useState } from 'react';
import {
  Download,
  Copy,
  Check,
  Terminal,
  FolderTree,
  FileCode,
  Laptop,
  Play,
  CheckCircle2,
  Box,
  Layers,
  Sparkles,
} from 'lucide-react';

export const PCTutorialGuideSection: React.FC = () => {
  const [copiedScript, setCopiedScript] = useState<string | null>(null);
  const [activeEngine, setActiveEngine] = useState<'godot' | 'unity'>('godot');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(id);
    setTimeout(() => setCopiedScript(null), 2500);
  };

  const godotPlayerScript = `extends CharacterBody3D

# Script: Player.gd (Vale do Cedro - Godot 4.3+)
# Controles Oficiais:
# WASD: Movimentação | Mouse: Rotação da Câmera
# Espaço: Pular | E: Ação / Interagir
# Botão Direito (RMB): Ataque com Espada
# Botão Esquerdo (LMB): Ativar Lanterna / Lampião / Escudo
# B / I: Mochila (Inventário) | 1 a 8: Barra Rápida (Hotbar)

@export var move_speed: float = 4.8
@export var sprint_speed: float = 7.2
@export var jump_velocity: float = 5.5
@export var mouse_sensitivity: float = 0.003
@export var max_stamina: float = 250.0

var current_stamina: float = 250.0
var is_lantern_on: bool = true
var gravity = ProjectSettings.get_setting("physics/3d/default_gravity")

# Rotação da câmera controlada pelo Mouse
var camera_yaw: float = 0.0
var camera_pitch: float = 0.35

@onready var camera_pivot: Node3D = $CameraPivot
@onready var lantern_light: SpotLight3D = $Model/Lantern/SpotLight3D
@onready var sword_mesh: MeshInstance3D = $Model/Sword
@onready var anim_player: AnimationPlayer = $Model/AnimationPlayer

func _ready():
	# Capturar o cursor do mouse para controle suave de câmera
	Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED)

func _unhandled_input(event):
	# Mouse para movimentação de tela / visão da câmera
	if event is InputEventMouseMotion and Input.get_mouse_mode() == Input.MOUSE_MODE_CAPTURED:
		camera_yaw -= event.relative.x * mouse_sensitivity
		camera_pitch = clamp(camera_pitch - event.relative.y * mouse_sensitivity, -0.6, 1.1)
		camera_pivot.rotation.x = camera_pitch
		rotation.y = camera_yaw

	# Tecla Esquerda do Mouse (LMB): Mão Direita — Ataque / Ferramenta / Arar / Regar / Semear
	if event.is_action_just_pressed("mouse_left"):
		perform_right_hand_action()

	# Tecla Direita do Mouse (RMB): Mão Esquerda — Lanterna / Lampião / Escudo / Comidas / Bebidas
	if event.is_action_just_pressed("mouse_right"):
		perform_left_hand_action()

	# Tecla E: Ação / Interagir
	if event.is_action_just_pressed("interact_action"):
		perform_interaction()

	# Tecla B / I: Abrir Mochila & Equipamentos (Mão Dir, Mão Esq, Cabeça, Torso)
	if event.is_action_just_pressed("toggle_backpack"):
		UI.toggle_backpack()

func _physics_process(delta):
	# Gravidade
	if not is_on_floor():
		velocity.y -= gravity * delta

	# Espaço: Pular
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = jump_velocity

	# Movimentação WASD (personagem mantém strafe enquanto sempre olha para a frente)
	var input_dir = Input.get_vector("move_left", "move_right", "move_forward", "move_backward")
	var direction = (transform.basis * Vector3(input_dir.x, 0, input_dir.y)).normalized()

	if direction:
		velocity.x = direction.x * move_speed
		velocity.z = direction.z * move_speed
	else:
		velocity.x = move_toward(velocity.x, 0, move_speed)
		velocity.z = move_toward(velocity.z, 0, move_speed)

	move_and_slide()

func perform_right_hand_action():
	print("Ação da Mão Direita (LMB) — Enxada, Espada, Regador ou Sementes")
	if anim_player and anim_player.has_animation("attack"):
		anim_player.play("attack")

func perform_left_hand_action():
	# Mão Esquerda (RMB): Lanterna/lampião, escudo, comidas/bebidas ou sementes
	is_lantern_on = !is_lantern_on
	if lantern_light:
		lantern_light.visible = is_lantern_on
	print("Ação da Mão Esquerda (RMB) — Lanterna/Lampião, Escudo ou Consumo")

func perform_interaction():
	print("Ação executada com a tecla E!")
	# Dispara raycast ou verifica área de interação próxima (Pipoca, leiras, NPCs)
`;

  const godotFarmPlotScript = `extends Area3D

# Script: FarmPlot.gd (Vale do Cedro)
# Regra Sagrada: Culturas NÃO morrem por falta de água (apenas pausam)

enum PlotState { DRY, WATERED, PLANTED, GROWN }
var current_state: PlotState = PlotState.DRY
var crop_name: String = "Milho Crioulo"
var days_watered: int = 0
var days_needed_to_grow: int = 8

@onready var soil_mesh: MeshInstance3D = $SoilMesh
@onready var plant_mesh: Node3D = $PlantMesh

func _ready():
	update_visuals()

# Chamado quando o jogador pressiona o botão de ação (E ou Botão Direito)
func interact_with_tool(tool_type: String):
	match tool_type:
		"hoe":
			if current_state == PlotState.DRY:
				print("Solo arado com a enxada!")
		"watering_can":
			if current_state != PlotState.WATERED:
				current_state = PlotState.WATERED
				days_watered += 1
				update_visuals()
				print("Leira regada! O milho voltará a crescer.")
		"seeds":
			if current_state == PlotState.WATERED or current_state == PlotState.DRY:
				current_state = PlotState.PLANTED
				update_visuals()
		"hand":
			if current_state == PlotState.GROWN:
				# Colheita realizada
				current_state = PlotState.DRY
				days_watered = 0
				update_visuals()
				print("Espiga de milho colhida!")

func on_new_day():
	# Se a terra estava regada ontem, o milho avança no crescimento
	if current_state == PlotState.WATERED:
		if days_watered >= days_needed_to_grow:
			current_state = PlotState.GROWN
		else:
			# Solo volta a ficar seco precisando de nova rega para continuar
			current_state = PlotState.DRY
		update_visuals()

func update_visuals():
	# Altera cor do solo e visibilidade da planta
	if soil_mesh:
		if current_state == PlotState.WATERED:
			soil_mesh.get_active_material(0).albedo_color = Color(0.18, 0.10, 0.05) # Terra molhada
		else:
			soil_mesh.get_active_material(0).albedo_color = Color(0.35, 0.23, 0.12) # Terra seca
	if plant_mesh:
		plant_mesh.visible = (current_state == PlotState.PLANTED or current_state == PlotState.GROWN)
`;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>GUIA PRÁTICO DE ENGENHARIA</span>
          <span>·</span>
          <span>DO DOCUMENTO AO EXECUTÁVEL .EXE</span>
          <span>·</span>
          <span className="text-emerald-400">PASSO A PASSO PARA PC</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Como Transformar Este GDD em um Jogo Jogável no Seu PC
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Tudo o que você precisa para criar o protótipo jogável no seu computador, gerar o executável <code className="text-amber-400">ValeDoCedro.exe</code> e testar com teclado, mouse e controle.
        </p>
      </div>

      {/* Roteiro Rápido em 5 Passos */}
      <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Play className="w-4 h-4 text-amber-400" />
          Roteiro Direto: O Caminho Mais Rápido (Menos de 2 Horas)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <span className="font-mono text-amber-400 font-bold">PASSO 1</span>
            <div className="font-semibold text-slate-100">Baixar a Engine</div>
            <p className="text-slate-400 leading-tight">
              Baixe o <strong>Godot 4.3</strong> (ou Unity 6). O Godot pesa apenas 100MB, não requer instalação pesada e roda direto no Windows.
            </p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <span className="font-mono text-amber-400 font-bold">PASSO 2</span>
            <div className="font-semibold text-slate-100">Criar o Projeto 3D</div>
            <p className="text-slate-400 leading-tight">
              Abra a engine, clique em <em>New Project</em>, escolha o renderizador <strong>Forward+</strong> ou <strong>Compatibility</strong> e crie a pasta.
            </p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <span className="font-mono text-amber-400 font-bold">PASSO 3</span>
            <div className="font-semibold text-slate-100">Copiar os Scripts</div>
            <p className="text-slate-400 leading-tight">
              Crie os arquivos <code className="text-amber-300">Player.gd</code> e <code className="text-amber-300">FarmPlot.gd</code> usando o código fornecido abaixo.
            </p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <span className="font-mono text-amber-400 font-bold">PASSO 4</span>
            <div className="font-semibold text-slate-100">Importar Modelos</div>
            <p className="text-slate-400 leading-tight">
              Arraste modelos 3D Low-Poly gratuitos de fazenda (.glb) ou primitivas com cores para montar a fazenda e a galinha.
            </p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <span className="font-mono text-amber-400 font-bold">PASSO 5</span>
            <div className="font-semibold text-slate-100">Exportar o .EXE</div>
            <p className="text-slate-400 leading-tight">
              Vá em <em>Project → Export → Windows Desktop</em> e gere seu executável autônomo para jogar ou enviar a amigos.
            </p>
          </div>
        </div>
      </div>

      {/* Engine Comparison & Recommendation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Godot 4 */}
        <div
          onClick={() => setActiveEngine('godot')}
          className={`p-5 rounded-xl border transition-all cursor-pointer ${
            activeEngine === 'godot'
              ? 'bg-[#182332] border-amber-400/80 shadow-sm'
              : 'bg-[#11161e] border-[#1d2734] hover:bg-[#141c26]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Box className="w-4 h-4 text-cyan-400" />
              Opção 1: Godot Engine 4.3 (Recomendação Principal)
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono font-semibold">
              Mais Rápido & Leve
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            100% gratuito e open-source (sem taxas nem logins). O GDScript é extremamente parecido com Python e fácil de aprender. Perfeito para a estética 3D Low Poly de Vale do Cedro.
          </p>
        </div>

        {/* Unity 6 */}
        <div
          onClick={() => setActiveEngine('unity')}
          className={`p-5 rounded-xl border transition-all cursor-pointer ${
            activeEngine === 'unity'
              ? 'bg-[#182332] border-amber-400/80 shadow-sm'
              : 'bg-[#11161e] border-[#1d2734] hover:bg-[#141c26]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              Opção 2: Unity 6 (URP)
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono">
              Grande Ecossistema
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Ideal caso você já programe em C# ou queira usar os milhares de assets de fazenda prontos disponíveis na Unity Asset Store. Utiliza o Universal Render Pipeline (URP).
          </p>
        </div>
      </div>

      {/* Ready-to-use Scripts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <FileCode className="w-4 h-4 text-amber-400" />
            Scripts Prontos para Uso no Seu Projeto PC (GDScript / Godot 4)
          </div>
          <span className="text-xs text-slate-400 font-mono">Prontos para Copiar e Colar</span>
        </div>

        {/* Script 1: Player Controller */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#0d1219] border-b border-[#1d2734]">
            <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
              <Terminal className="w-3.5 h-3.5" />
              <span>scripts/Player.gd — Movimentação WASD, Lanterna & Estamina</span>
            </div>
            <button
              onClick={() => copyToClipboard(godotPlayerScript, 'player')}
              className="px-3 py-1 rounded text-xs font-medium bg-[#17212e] hover:bg-[#202e40] text-slate-200 border border-[#2a3c52] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copiedScript === 'player' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedScript === 'player' ? 'Copiado!' : 'Copiar Código'}</span>
            </button>
          </div>
          <div className="p-4 bg-[#0a0d13] overflow-x-auto">
            <pre className="text-xs font-mono text-slate-300 leading-relaxed">
              {godotPlayerScript}
            </pre>
          </div>
        </div>

        {/* Script 2: Farm Plot System */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#0d1219] border-b border-[#1d2734]">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
              <Terminal className="w-3.5 h-3.5" />
              <span>scripts/FarmPlot.gd — Sistema de Plantação sem Morte por Falta de Água</span>
            </div>
            <button
              onClick={() => copyToClipboard(godotFarmPlotScript, 'farm')}
              className="px-3 py-1 rounded text-xs font-medium bg-[#17212e] hover:bg-[#202e40] text-slate-200 border border-[#2a3c52] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copiedScript === 'farm' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedScript === 'farm' ? 'Copiado!' : 'Copiar Código'}</span>
            </button>
          </div>
          <div className="p-4 bg-[#0a0d13] overflow-x-auto">
            <pre className="text-xs font-mono text-slate-300 leading-relaxed">
              {godotFarmPlotScript}
            </pre>
          </div>
        </div>
      </div>

      {/* Modelos 3D Low Poly Gratuitos */}
      <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Box className="w-4 h-4 text-purple-400" />
          Onde Conseguir os Modelos 3D Low Poly Gratuitos
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1">
            <div className="font-semibold text-slate-200">1. Kenney.nl (Domínio Público CC0)</div>
            <p className="text-slate-400">
              Pacotes gratuitos como <em>Nature Kit</em>, <em>Furniture Kit</em> e <em>Graveyard Kit</em> no estilo Low Poly perfeito para Vale do Cedro.
            </p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1">
            <div className="font-semibold text-slate-200">2. Quaternius Low Poly Farm</div>
            <p className="text-slate-400">
              Modelos gratuitos de galinhas, vacas, celeiros, cercas e tratores prontos para arrastar e soltar na cena do Godot ou Unity.
            </p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1">
            <div className="font-semibold text-slate-200">3. Modelagem no Blender</div>
            <p className="text-slate-400">
              Use uma textura de paleta de cores única (256x256 pixels) para colorir casas coloniais e telhas de barro sem precisar de texturização complexa.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
