import { Referee_Stage, Referee_Command } from '@/proto/ssl_gc_referee_message_pb'
import { Team } from '@/proto/ssl_gc_common_pb'
import {
  type GameEvent,
  type GameEvent_BotCrashDrawn,
  type GameEvent_BotCrashUnique,
} from '@/proto/ssl_gc_game_event_pb'

const stageToText = new Map<Referee_Stage, string>([
  [Referee_Stage.NORMAL_FIRST_HALF_PRE, '上半场准备'],
  [Referee_Stage.NORMAL_FIRST_HALF, '上半场'],
  [Referee_Stage.NORMAL_HALF_TIME, '中场休息'],
  [Referee_Stage.NORMAL_SECOND_HALF_PRE, '下半场准备'],
  [Referee_Stage.NORMAL_SECOND_HALF, '下半场'],
  [Referee_Stage.EXTRA_TIME_BREAK, '加时赛前休息'],
  [Referee_Stage.EXTRA_FIRST_HALF_PRE, '加时赛上半场准备'],
  [Referee_Stage.EXTRA_FIRST_HALF, '加时赛上半场'],
  [Referee_Stage.EXTRA_HALF_TIME, '加时赛中场休息'],
  [Referee_Stage.EXTRA_SECOND_HALF_PRE, '加时赛下半场准备'],
  [Referee_Stage.EXTRA_SECOND_HALF, '加时赛下半场'],
  [Referee_Stage.PENALTY_SHOOTOUT_BREAK, '点球大战前休息'],
  [Referee_Stage.PENALTY_SHOOTOUT, '点球大战'],
  [Referee_Stage.POST_GAME, '比赛结束'],
])

export const mapStageToText = (stage: Referee_Stage): string => {
  const text = stageToText.get(stage)
  if (text !== undefined) {
    return text
  }
  return `未知比赛阶段：${stage}`
}

const commands = new Map<Referee_Command, { label: string; team?: Team }>([
  [Referee_Command.HALT, { label: 'HALT' }],
  [Referee_Command.STOP, { label: 'Stop' }],
  [Referee_Command.NORMAL_START, { label: 'Normal Start' }],
  [Referee_Command.FORCE_START, { label: 'Force Start' }],
  [Referee_Command.PREPARE_KICKOFF_YELLOW, { label: 'Kickoff', team: Team.YELLOW }],
  [Referee_Command.PREPARE_KICKOFF_BLUE, { label: 'Kickoff', team: Team.BLUE }],
  [Referee_Command.PREPARE_PENALTY_YELLOW, { label: 'Penalty Kick', team: Team.YELLOW }],
  [Referee_Command.PREPARE_PENALTY_BLUE, { label: 'Penalty Kick', team: Team.BLUE }],
  [Referee_Command.DIRECT_FREE_YELLOW, { label: 'FreeKick', team: Team.YELLOW }],
  [Referee_Command.DIRECT_FREE_BLUE, { label: 'FreeKick', team: Team.BLUE }],
  [Referee_Command.INDIRECT_FREE_YELLOW, { label: 'Indirect FreeKick', team: Team.YELLOW }],
  [Referee_Command.INDIRECT_FREE_BLUE, { label: 'Indirect FreeKick', team: Team.BLUE }],
  [Referee_Command.TIMEOUT_YELLOW, { label: 'Timeout', team: Team.YELLOW }],
  [Referee_Command.TIMEOUT_BLUE, { label: 'Timeout', team: Team.BLUE }],
  [Referee_Command.GOAL_YELLOW, { label: 'Goal', team: Team.YELLOW }],
  [Referee_Command.GOAL_BLUE, { label: 'Goal', team: Team.BLUE }],
  [Referee_Command.BALL_PLACEMENT_YELLOW, { label: 'Ball Placement', team: Team.YELLOW }],
  [Referee_Command.BALL_PLACEMENT_BLUE, { label: 'Ball Placement', team: Team.BLUE }],
])

export const commandTeam = (command: Referee_Command) => commands.get(command)?.team

export const mapCommandToText = (command: Referee_Command) =>
  commands.get(command)?.label ?? `未知指令：${command}`

const teamName = (team: Team) =>
  team === Team.BLUE ? 'Blue' : team === Team.YELLOW ? 'Yellow' : '未知队伍'

const formatTeam = (team: Team) => {
  if (team === Team.UNKNOWN) return '未知队伍'
  const color = team === Team.BLUE ? 'blue' : 'yellow'
  return `<span class="team-${color}">${teamName(team)}</span>`
}

export const mapCommandWithTeamToText = (command: Referee_Command) => {
  const team = commandTeam(command)
  const label = mapCommandToText(command)
  return team == null ? label : `${formatTeam(team)} ${label}`
}

export const formatTeamFromGameEvent = (gameEvent: GameEvent): string => {
  const event = gameEvent.event.value
  if (!event) return ''
  return 'byTeam' in event ? formatTeam(event.byTeam) : '双方'
}

// Optional protobuf fields inherit defaults. Only display values sent by the referee.
const has = (event: object, key: string) => Object.prototype.hasOwnProperty.call(event, key)
const bot = (event: object, key: string, id: number) => (has(event, key) ? `${id}号` : '')
const distance = (v: number) => `${v.toFixed(2)} m`
const velocity = (v: number) => `${v.toFixed(1)} m/s`
const seconds = (v: number) => `${v.toFixed(1)} 秒`

function details(text: string, ...parts: (string | false)[]) {
  const info = parts.filter(Boolean).join('，')
  return info ? `${text}（${info}）` : text
}

function crashDetails(
  event: GameEvent_BotCrashDrawn | GameEvent_BotCrashUnique,
  text: string,
  skipped = false,
) {
  return details(
    text,
    skipped && '已忽略',
    has(event, 'crashSpeed') && `碰撞速度 ${velocity(event.crashSpeed)}`,
    has(event, 'crashAngle') && `速度方向夹角 ${Math.round((event.crashAngle * 180) / Math.PI)}°`,
    has(event, 'speedDiff') && `速度差 ${velocity(event.speedDiff)}`,
  )
}

const withReason = (text: string, reason: string) => (reason ? `${text}：${reason}` : text)

export const mapGameEventToText = (gameEvent: GameEvent): string => {
  const { value } = gameEvent.event
  const id = value && 'byBot' in value ? bot(value, 'byBot', value.byBot) : ''
  const text = eventDescription(gameEvent)
  if (!id) return text
  if (
    gameEvent.event.case === 'ballLeftFieldTouchLine' ||
    gameEvent.event.case === 'ballLeftFieldGoalLine'
  ) {
    return details(text, `${id}最后触球`)
  }
  return `${id}：${text}`
}

function eventDescription(gameEvent: GameEvent): string {
  const { case: kind, value: e } = gameEvent.event
  switch (kind) {
    case 'noProgressInGame':
      return details('僵持', has(e, 'time') && seconds(e.time))
    case 'placementFailed':
      return details(
        '放球失败',
        has(e, 'remainingDistance') && `距目标点 ${distance(e.remainingDistance)}`,
        has(e, 'nearestOwnBotDistance') &&
          `最近的己方机器人距球 ${distance(e.nearestOwnBotDistance)}`,
      )
    case 'placementSucceeded':
      return details(
        '放球成功',
        has(e, 'distance') && `放球距离 ${distance(e.distance)}`,
        has(e, 'timeTaken') && `耗时 ${seconds(e.timeTaken)}`,
        has(e, 'precision') && `位置误差 ${distance(e.precision)}`,
      )
    case 'botSubstitution':
      return '机器人更换'
    case 'excessiveBotSubstitution':
      return '机器人更换次数超限'
    case 'tooManyRobots':
      return details(
        '场上机器人超员',
        has(e, 'numRobotsOnField') && `场上 ${e.numRobotsOnField} 台`,
        has(e, 'numRobotsAllowed') && `允许 ${e.numRobotsAllowed} 台`,
      )
    case 'ballLeftFieldTouchLine':
      return '边线出界'
    case 'ballLeftFieldGoalLine':
      return '底线出界'
    case 'possibleGoal':
      return '待确认的进球'
    case 'goal':
      return '进球有效'
    case 'invalidGoal':
      return withReason('进球无效', e.message)
    case 'aimlessKick':
      return '无意义射门'
    case 'keeperHeldBall':
      return details('守门员清球超时', has(e, 'duration') && seconds(e.duration))
    case 'attackerDoubleTouchedBall':
      return '二次触球'
    case 'attackerTouchedBallInDefenseArea':
      return '对方禁区内触球'
    case 'botDribbledBallTooFar':
      return '带球过度'
    case 'botKickedBallTooFast':
      return details('球速过快', has(e, 'initialBallSpeed') && velocity(e.initialBallSpeed))
    case 'attackerTooCloseToDefenseArea':
      return details('距对方禁区过近', has(e, 'distance') && distance(e.distance))
    case 'botInterferedPlacement':
      return '干扰放球'
    case 'botCrashDrawn':
      return crashDetails(
        e,
        `Blue 机器人${has(e, 'botBlue') ? e.botBlue : ''}和 Yellow 机器人${has(e, 'botYellow') ? e.botYellow : ''}碰撞`,
      )
    case 'botCrashUnique':
    case 'botCrashUniqueSkipped': {
      const opponent = e.byTeam === Team.BLUE ? 'Yellow' : e.byTeam === Team.YELLOW ? 'Blue' : '对方'
      const from = has(e, 'violator') ? `${teamName(e.byTeam)} ${e.violator}` : teamName(e.byTeam)
      const to = has(e, 'victim') ? `${opponent} ${e.victim}` : opponent
      return crashDetails(e, `${from} 撞向 ${to}`, kind === 'botCrashUniqueSkipped')
    }
    case 'botPushedBot':
    case 'botPushedBotSkipped': {
      const text = `${bot(e, 'violator', e.violator)}推挤对方${bot(e, 'victim', e.victim)}`
      return details(
        text,
        kind === 'botPushedBotSkipped' && '已忽略',
        has(e, 'pushedDistance') && distance(e.pushedDistance),
      )
    }
    case 'botHeldBallDeliberately':
      return details('护球', has(e, 'duration') && seconds(e.duration))
    case 'botTippedOver':
      return '翻倒'
    case 'botDroppedParts':
      return '掉落零件'
    case 'botTooFastInStop':
      return details('停止状态超速', has(e, 'speed') && velocity(e.speed))
    case 'defenderTooCloseToKickPoint':
      return details('防守方离球过近', has(e, 'distance') && distance(e.distance))
    case 'defenderInDefenseArea':
      return details('非守门员禁区触球', has(e, 'distance') && `进入禁区 ${distance(e.distance)}`)
    case 'multipleCards':
      return '累计黄牌'
    case 'multipleFouls':
      return withReason('累计犯规', e.causedGameEvents.map(mapGameEventToText).join('、'))
    case 'unsportingBehaviorMinor':
      return withReason('轻微违反体育精神', e.reason)
    case 'unsportingBehaviorMajor':
      return withReason('严重违反体育精神', e.reason)
    case 'boundaryCrossing':
      return '将球踢出边界'
    case 'penaltyKickFailed':
      return withReason('点球失败', e.reason)
    case 'challengeFlag':
      return '提出判决挑战'
    case 'challengeFlagHandled':
      return e.accepted ? '判决挑战成功' : '判决挑战失败'
    case 'emergencyStop':
      return '紧急暂停'
    case 'prepared':
      return '双方准备就绪'
    case 'indirectGoal':
      return '间接任意球直接入门'
    case 'chippedGoal':
      return '挑射入门'
    case 'kickTimeout':
      return '任意球开出超时'
    case 'attackerTouchedOpponentInDefenseArea':
      return '在对方禁区内接触对方机器人'
    case 'attackerTouchedOpponentInDefenseAreaSkipped':
      return '在对方禁区内接触对方机器人（已忽略）'
    case 'defenderInDefenseAreaPartially':
      return '部分进入己方禁区后触球'
    case 'multiplePlacementFailures':
      return '多次放球失败'
    default:
      return '未知比赛事件'
  }
}
