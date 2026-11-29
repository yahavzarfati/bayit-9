import { normalizeSharedWallpaperPath, normalizeSharedWallpapers } from './shared-wallpapers.js';
import { stateInventoryChanged } from './state-inventory.js';
import { appearanceHelperChoices, normalizeAppearanceHelpers } from './appearance-helpers.js';
import {
  BACKGROUNDS, classicRoomTitle, CUSTOM_ROOM_PREFIX, dashboardRoomMemberships, dashboardRoomOptions, DEFAULT_ROOM_TEMPERATURE_GRAPH_COLOR, DEVICE_ICONS, discoverRooms,
  isVisibleEntity, languageFor, MAX_ROOM_SHORTCUTS, normalizeProfile,
  normalizeClimatePresetShortcut, normalizeRoomControlName, normalizeRoomIcon, normalizeRoomTemperatureGraphColor, normalizeShortcutDetailEntities, normalizeShortcutDetailRoutes,
  normalizeRoomVacuumSummary, normalizeUnreportedSwingMode,
  popupAliasDestinations, PROFILE_DOMAINS, ROOM_PANEL_KINDS, roomLightTilePlacement, roomPanelOptions, roomSections, supportsRoomSectionColumns, roomShortcutDevices, roomShortcutSettings, roomVacuumPresentation, ROOM_VACUUM_SUMMARY_DOMAINS,
  selectableRoomEntities, selectedRoomIds,
  shortcutPanelOptions, STRATEGY_NAME, supportsHomeShortcutPower, supportsNativeShortcutDetails, supportsShortcutWithoutDetails,
  supportsRoomTemperatureSource, supportsRoomApplianceTile, supportsRoomBoilerQuickPower, supportsRoomBoilerScheduleEntry, supportsRoomCompactDevice, usesAutomaticRoomDevices,
} from './strategy-model.js';
import { languages } from './bayit-dashboard-i18n.js';
import { ROOM_ICONS } from './home-edit.js';
import { createIconKeyboard, iconKeyboardStyles } from './icon-keyboard.js';
import { climateOptionLabel } from './panel-controls.js';
import { buildToolbarEditor } from './toolbar-editor.js';
import { activityKinds, activitySources, normalizeRoomActivities } from './room-appliance.mjs';
import { availableLightFixedColorScript, getDeviceModel, isPairedLightCompanion, isPairedLightStatusRefresh, supportsRoomShutdown } from './device-control.mjs';
import { createScriptRegistry } from './entity-registry-lookup.js';
import { buildRoomLayout, initialRoomLayoutBindings, resolveRoomLayout,
  roomLayoutCandidates, roomLayoutOverride } from './room-templates.js';
import { lightEffectCategoryOptions, lightEffectCategoryTitles, normalizeLightEffectCategorySource,
  normalizeLightEffectLights, normalizeLightEffectGroups, normalizeLightModeSource } from './light-effects.js';
import { createPopupRouteId, isPopupAliasCloseRoute, isPopupFragment, normalizePopupAliasCloseRoutes, normalizePopupAliases,
  parsePopupRoute } from './popup-routes.js';

const WORDS = {
  en: {
    lightEffects: 'Light effect categories', effectLight: 'Light', effectGroup: 'Category',
    effectLayout: 'Effect browser layout', effectPaged: 'Pages', effectSceneGrid: 'Scene grid',
    effectSceneOnSelect: 'Scene grid (activate on selection)',
    effectFavorites: 'Allow personal favorites on this device', lightStatusRefresh: 'Light status refresh button',
    lightModeSource: 'Light opening mode source', lightFixedColorOption: 'Fixed-color option',
    lightApplyThroughSelector: 'Apply effects through this light’s selector',
    lightFixedColorScript: 'Fixed-color action script',
    lightFixedColorScriptHint: 'Choose a script that sets a color on this light and updates its paired selector.',
    lightCategorySource: 'Shared category helper', lightCategoryAll: 'Helper option for All effects',
    lightCategoryMatching: 'Category names must match the helper’s option names.',
    newEffectGroup: 'New category', effectGroupName: 'Category name', addEffectGroup: 'Add category',
    removeEffectGroup: 'Delete category', availableEffect: 'Available effect', chooseEffect: 'Select an effect',
    addEffect: 'Add effect', removeEffect: 'Remove effect',
    unavailableEffect: 'Currently unavailable', noEffectLights: 'No visible lights currently report effects.',
    noEffectOptions: 'This light is not reporting effects right now. Saved categories are kept.',
    title: 'Dashboard title', language: 'Language', automatic: 'Home Assistant language',
    setupDashboard: 'Dashboard', setupGeneral: 'General', setupRoomsAndDevices: 'Rooms and devices',
    setupAdvancedControls: 'Advanced device controls',
    areas: 'Rooms', unassigned: 'Include devices without a room',
    roomSelection: 'Rooms on the dashboard', allRooms: 'Automatic', selectedRooms: 'Choose rooms and order',
    shownRoomOrder: 'Displayed rooms and order',
    manageRooms: 'Manage rooms', roomOrder: 'Room order', orderHomeAssistant: 'Home Assistant order',
    orderAlphabetical: 'Alphabetical', orderCustom: 'Custom order', showRoom: 'Show room',
    roomContents: 'Room contents', hideDevice: 'Hide device', showDevice: 'Show device',
    roomContentsSearch: 'Find a device in this room', roomContentsVisibility: 'Device visibility',
    roomContentsAll: 'All', roomContentsVisible: 'Visible', roomContentsHidden: 'Hidden',
    hiddenOnDashboard: 'Hidden on this dashboard', hiddenInRoom: 'Hidden in this room',
    hiddenInRoomPanel: 'Hidden in the room panel',
    roomToAdd: 'Available rooms', addRoom: 'Show room', createRoom: 'New dashboard-only room',
    newRoomName: 'New room name', newRoomHint: 'This room exists only on this dashboard.',
    finishNewRoom: 'Create this room or cancel it before saving the dashboard.',
    roomName: 'Room display name', roomToEdit: 'Room to customize', roomIcon: 'Room icon', defaultRoomIcon: 'Default icon',
    roomTitleBreak: 'Room name line break in classic layout', roomTitleAuto: 'Wrap automatically',
    roomControlDisplay: 'Device display', roomControlDevice: 'Device to customize', roomControlName: 'Name in this room',
    roomDevicePopupName: 'Device popup title',
    roomControlShow: 'Show name in this room', roomDeviceIcon: 'Icon in this room', roomDeviceIconDefault: 'Use default icon',
    roomPanelIconOptions: 'Separate room panel icon', roomPanelIcon: 'Icon in the room panel', roomPanelIconDefault: 'Use shared icon',
    roomInlineLight: 'Show brightness and temperature in this room',
    roomCompactInlineLight: 'Use a compact light-control row',
    roomNativeCoverHeader: 'Open Home Assistant details from the cover header',
    roomDualLightDetail: 'Show both sliders in light details',
    roomCompactLightReading: 'Show reported values in compact light controls',
    roomWhiteLightPresets: 'Show Warm, Neutral and Cool white presets',
    roomNativeLightHold: 'Open Home Assistant details with a long press on this light',
    roomApplianceTile: 'Show as an appliance tile',
    roomBoilerQuickPower: 'Boiler quick power',
    roomBoilerQuickPowerHint: 'Tap for manual power. Hold to choose a timer duration.',
    roomBoilerScheduleEntry: 'Open the schedule from the room boiler header',
    roomClimatePower: 'Show quick power for this climate device',
    roomCompactClimateControls: 'Arrange thermostat controls in a compact row',
    climatePresetShortcut: 'Preset shortcut', climatePresetNone: 'No shortcut', climatePresetLabel: 'Shortcut label',
    climatePresetIcon: 'Shortcut icon', climatePresetHighlight: 'Highlight when this preset is reported',
    climatePresetHighlightDefault: 'When the shortcut preset is active', climatePresetUnavailable: 'Unavailable preset',
    climatePresetShortcutOnly: 'Show only the preset shortcut',
    roomPanelShow: 'Show device in room panel', roomPanelHint: 'For quick access from Home, add the device in Room shortcuts.',
    roomHomeActivity: 'Show device activity on the room card',
    lightCount: 'Lights in the room count', lightCountHint: 'With no lights selected, the count includes every room light.',
    lightCountReset: 'Use automatic lighting count',
    roomShutdown: 'Devices turned off by the room icon',
    roomShutdownHint: 'Select the devices to turn off when you tap the room icon. Leave the list empty to open the room from the icon.',
    roomShutdownReset: 'Remove room icon action',
    newRoom: 'Create room', customRoom: 'Dashboard room', deleteRoom: 'Delete dashboard room',
    noRooms: 'No rooms to customize yet.',
    moveUp: 'Move up', moveDown: 'Move down', hideRoom: 'Hide room',
    automaticDevices: 'Automatic', manualDevices: 'Choose devices and order',
    roomDevices: 'Devices in this room', deviceToAdd: 'Available devices', addDevice: 'Add device',
    roomGroupControls: 'Room group controls', roomGroupControlsAuto: 'Automatic',
    roomGroupControlsShow: 'Show group controls', roomGroupControlsHide: 'Hide group controls',
    extraRoomDevices: 'Additional devices',
    extraRoomDeviceHint: 'Home Assistant keeps adding new devices from this area. A device added here stays in its other rooms.',
    addExtraRoomDevice: 'Also show in this room', noExtraRoomDevices: 'No additional devices.',
    roomDeviceSearch: 'Find a device to add',
    roomDeviceMove: 'After saving, the device will move from {room} to this room on the dashboard.',
    roomDeviceKeep: 'After saving, the device will also appear here and stay in {rooms}.',
    keepInAutomaticRoom: 'Keep in the automatic room too',
    roomDeviceEmpty: 'The previous room will be hidden while empty.',
    readOnlyRoom: 'Show status only for selected room devices',
    applianceBadges: 'Appliance activity badges', applianceKind: 'Appliance', saveAppliance: 'Save badge', removeAppliance: 'Remove badge',
    applianceMissing: 'Choose the required sources to save this badge.',
    applianceFields: { operation_entity: 'Operating state', finish_entity: 'Expected finish time',
      power_entity: 'Power state', done_entity: 'Completion sensor', progress_entity: 'Progress (%)',
      boiler_entity: 'Boiler in this room', started_at_entity: 'Boiler start date and time helper',
      vacuum_entity: 'Robot vacuum entity', status_entity: 'Detailed robot status sensor',
      cleaning_entity: 'Cleaning binary sensor', mop_mode_entity: 'Mop mode' },
    roomCompactMedia: 'Show compact media controls in this room',
    roomCompactDevice: 'Show as a compact device card',
    roomMediaLink: 'Open on media press and hold', roomMediaNone: 'No panel', roomMediaDefault: 'Media',
    roomTemperatureSource: 'Temperature on home card', roomTemperatureAuto: 'Automatic',
    roomTemperatureGraph: 'Compact temperature graph', roomTemperatureGraphColor: 'Graph line color',
    roomTemperatureFallback: 'Fallback room temperature', roomTemperatureNoFallback: 'None',
    roomVacuumLink: 'Vacuum panel', roomVacuumDefault: 'Robot vacuum',
    roomVacuumGesture: 'Open the vacuum panel with', roomVacuumTap: 'Tap', roomVacuumHold: 'Press and hold',
    roomVacuumDisplay: 'Vacuum controls in the room', roomVacuumAll: 'All available controls',
    roomVacuumCleaning: 'Cleaning controls', roomVacuumTile: 'Status tile',
    roomVacuumSummary: 'Vacuum status readings', roomVacuumNoReading: 'None',
    roomVacuumReadings: {status_entity:'Status sensor', battery_entity:'Battery sensor',
      progress_entity:'Progress sensor', cleaning_entity:'Cleaning indicator'},
    sections: 'Room sections', sectionMode: 'Section arrangement', automaticSections: 'Automatic grouping',
    roomTemplates: 'Room layouts', roomTemplateRoom: 'Room to arrange', roomTemplateChoice: 'Layout template',
    roomTemplateChoose: 'Choose a layout', roomTemplateNoDevice: 'No compatible device in this room',
    roomTemplateDaily: 'Daily controls', roomTemplateComfort: 'Comfort and readings', roomTemplateAccess: 'Access and security',
    roomTemplateCopy: 'Use layout from', roomTemplateSkip: 'Leave in automatic grouping',
    roomTemplateHint: 'Choose a layout and check which devices from this room go in each group. Other devices stay in automatic groups.',
    roomTemplateReplace: 'Replace this room’s current groups', roomTemplateCreate: 'Create groups', roomTemplateReplaceAction: 'Replace groups',
    roomTemplateEmpty: 'This layout has no groups that can be filled here.',
    roomTemplateApplied: 'Layout added to the dashboard draft.',
    roomTemplateNeedsRoom: 'Assign devices to a room in Home Assistant or create a room with devices to begin.',
    roomTemplateChanged: 'The room or its devices have changed. Review the layout again.',
    manualSections: 'Arrange sections manually',
    editSection: 'Section to customize', addSection: 'Add section', removeSection: 'Delete section',
    sectionType: 'Section type', sectionTitle: 'Section heading', sectionDevice: 'Room device',
    coverSectionLayout: 'Cover card layout', deviceSectionLayout: 'Device card layout',
    sectionColumnsAuto: 'Automatic', sectionColumnsTwo: 'Two columns when there is room',
    sectionTileStatusAttention: 'Show tile status only when pending or unavailable',
    addToSection: 'Move to this section', removeFromSection: 'Remove from section', sectionEmpty: 'No devices in this section.',
    noDevices: 'No devices selected.', noMatches: 'No matching devices', missing: 'Unavailable',
    discovery: 'Automatic device selection', controls: 'Controls only', allDevices: 'All supported devices',
    appearance: 'Shared appearance settings', background: 'Wallpaper', layout: 'Room titles', shape: 'Button shape',
    wideAlignment: 'Align dashboard to the left on wide screens',
    appearanceSync: 'Save admin appearance choices for the household immediately',
    appearanceHelpers: 'Household appearance helpers', appearanceSetting: 'Setting to share',
    appearanceHelper: 'Input select helper', appearanceNotShared: 'Use locally',
    appearanceHelperHint: 'Match the helper’s choices to dashboard settings. Members with access to the helper can share those choices.',
    appearanceHelperEmpty: 'This helper has no reported choices.',
    sharedWallpaper: 'Shared photos', sharedWallpaperItem: 'Shared wallpaper', newWallpaper: 'New photo',
    wallpaperName: 'Photo name', wallpaperPath: 'Local image path', wallpaperPreview: 'Local thumbnail path (optional)',
    wallpaperHint: 'Use a photo served by this Home Assistant under /local/.',
    addWallpaper: 'Add photo', updateWallpaper: 'Update photo', removeWallpaper: 'Remove photo',
    invalidWallpaperPath: 'Enter a local JPG, PNG, WebP, or AVIF path starting with /local/.',
    toolbar: 'Toolbar and extra screens', fullscreen: 'Hide Home Assistant chrome on this dashboard',
    popupLinks: 'Popup links', popupLinkEntry: 'Link to edit', popupLinkNew: 'New popup link',
    popupLinkFragment: 'Old link fragment', popupLinkDestination: 'Popup destination', popupLinkChoose: 'Choose a destination',
    popupLinkClose: 'On close', popupLinkHome: 'Dashboard home',
    popupLinkRooms: 'Rooms', popupLinkDevices: 'Room devices', popupLinkScreens: 'Screens', popupLinkUnavailable: 'Destination unavailable',
    popupLinkAdd: 'Add link', popupLinkUpdate: 'Update link', popupLinkRemove: 'Remove link',
    popupLinkInvalid: 'Enter only the fragment from the old URL, such as #old-room.',
    popupLinkConflict: 'This fragment already opens a popup on this dashboard.',
    popupLinkSelect: 'Choose an available popup on this dashboard.', popupLinkLimit: 'This dashboard has reached the limit for popup links.',
    boilerTimerWithDetails: 'Show the boiler timer with schedule or history',
    boilerDetailPreference: 'Shared Schedule and History helper',
    boilerDetailPreferenceHint: 'Use a dedicated Toggle helper. On opens History and off opens Schedule.',
    boilerDetailPreferenceError: 'Choose an available Toggle helper dedicated to this view.',
    scheduleSave: 'Boiler schedule save script (optional)', scheduleDelete: 'Boiler schedule delete script (optional)',
    classic: 'Alongside the controls', header: 'At the top', soft: 'Rounded', circle: 'Circle', square: 'Square',
    devices: 'Device visibility', hidden: 'Hide devices', included: 'Add other entities',
    overview: 'Home overview', overviewDevices: 'Devices and sensors to show',
    overviewHint: 'Choose devices for the overview button, such as a lock, people, a calendar or an energy sensor.',
    shortcuts: 'Room shortcuts', shortcutRoom: 'Room', automaticShortcuts: 'Choose shortcuts automatically',
    shortcut: 'Shortcut', shortcutHint: 'Pick up to six devices in display order.',
    homeHeaterCutoff: 'Automatic heater cutoff', homeHeaterCutoffHint: 'Select the automation that starts this heater’s Simple Timer when its relay turns on from outside the timer.',
    heaterPopupQuickPower: 'Switch power with the heater icon in its popup',
    shortcutPower: 'Short tap', shortcutPowerDevice: 'Switch power with a short tap · {name}',
    shortcutDetails: 'Long-press gesture', shortcutDetailsDevice: 'Open details with a long press · {name}',
    shortcutDestination: 'Long-press destination · {name}', shortcutBayitDetails: 'Device details in Bayit 9',
    shortcutNativeDetails: 'Device details in Home Assistant', shortcutPanel: 'Screen · {name}',
    noShortcutRooms: 'Add a device to a visible room to set its shortcuts.',
    profiles: 'Boiler and heater controls', entity: 'Heating device', kind: 'Control profile',
    heater: 'Room heater', boiler: 'Water heater or boiler', displayName: 'Display name',
    climate: 'Air conditioner or thermostat', swingFallback: 'Display when vertical swing is unreported', timerSource: 'Timer source', serverTimer: 'Home Assistant timer or script',
    simpleTimer: 'Simple Timer', simpleTimerDevice: 'Simple Timer sensor', simpleTimerTarget: 'Device linked to Simple Timer',
    timerLinkError: 'Choose a Simple Timer sensor linked to this heating device or its supported proxy.',
    timerTargetMismatch: 'Simple Timer reports {device}. Timer controls need a matching target.',
    idleZeroDuration: 'Allow an unselected timer duration (0 minutes)',
    runningSliderStop: 'Show Stop beside the duration slider while the timer runs',
    dailyUsage: 'Daily usage sensor', allowDailyUsageReset: 'Allow reset of this daily usage counter', presets: 'Preset minutes', presetError: 'Use preset minutes within the selected range and step.',
    levelSteps: 'Number of heating levels', levelRead: 'Heating level feedback', levelSelect: 'Level selection script',
    levelSelectError: 'Set 2–12 heating levels and choose the level feedback helper for this script.',
    levelActivity: 'Additional heater activity script', levelActivityHint: 'Shows level changes started by another control or automation.',
    levelPreselect: 'Next-start level helper',
    levelPreselectHint: 'Choose a helper that the heater reads at startup and whose changes never issue device commands.',
    levelPreselectError: 'Set 2–12 heating levels and choose a Simple Timer linked to the heater switch.',
    start: 'Scheduled start script', stop: 'Stop script', timer: 'Timer', none: 'None',
    level: 'Heating level entity', durationField: 'Duration field', min: 'Shortest run in minutes', max: 'Longest run in minutes',
    step: 'Step in minutes', add: 'Add profile', save: 'Save profile', edit: 'Edit',
    finishProfile: 'Save this profile or cancel its changes before saving the dashboard.',
    remove: 'Remove', clear: 'Cancel', choose: 'Select a device',
    invalid: 'Select a heating device to save the profile.',
    profileInUse: 'Profile already exists',
    profileConflict: 'This device already has a control profile. Edit the existing profile to change its settings.',
    hint: 'Select the Home Assistant entities that already control this device. Use a server-side start script for timed heating.',
    units: 'minutes', searchable: 'Filter entities',
  },
  he: {
    lightEffects: 'קטגוריות אפקטים לתאורה', effectLight: 'תאורה', effectGroup: 'קטגוריה',
    effectLayout: 'תצוגת אפקטים', effectPaged: 'עמודים', effectSceneGrid: 'רשת סצנות',
    effectSceneOnSelect: 'רשת סצנות (הפעלה בבחירה)',
    effectFavorites: 'אפשר סימון מועדפים אישיים במכשיר', lightStatusRefresh: 'כפתור לרענון מצב המנורה',
    lightModeSource: 'מקור למצב הפתיחה של התאורה', lightFixedColorOption: 'אפשרות לצבע קבוע',
    lightApplyThroughSelector: 'הפעלת אפקטים דרך הבורר של המנורה',
    lightFixedColorScript: 'סקריפט למעבר לצבע קבוע',
    lightFixedColorScriptHint: 'בחרו סקריפט שמגדיר צבע במנורה הזו ומעדכן את הבורר שלה.',
    lightCategorySource: 'בורר לקטגוריה משותפת', lightCategoryAll: 'אפשרות בורר לכל האפקטים',
    lightCategoryMatching: 'שמות הקטגוריות צריכים להתאים לשמות האפשרויות בבורר.',
    newEffectGroup: 'קטגוריה חדשה', effectGroupName: 'שם קטגוריה', addEffectGroup: 'הוספת קטגוריה',
    removeEffectGroup: 'מחיקת קטגוריה', availableEffect: 'אפקט זמין', chooseEffect: 'בחירת אפקט',
    addEffect: 'הוספת אפקט', removeEffect: 'הסרת אפקט',
    unavailableEffect: 'לא זמין כרגע', noEffectLights: 'אין כרגע מנורות מוצגות שמדווחות על אפקטים.',
    noEffectOptions: 'המנורה אינה מדווחת כרגע על אפקטים. הקטגוריות הקיימות נשמרות.',
    title: 'שם הדשבורד', language: 'שפה', automatic: 'שפת Home Assistant',
    setupDashboard: 'דשבורד', setupGeneral: 'כללי', setupRoomsAndDevices: 'חדרים ומכשירים',
    setupAdvancedControls: 'שליטה מתקדמת במכשירים',
    areas: 'חדרים', unassigned: 'הצגת מכשירים ללא חדר',
    roomSelection: 'חדרים בדשבורד', allRooms: 'בחירה אוטומטית', selectedRooms: 'בחירת חדרים וסדר',
    shownRoomOrder: 'חדרים מוצגים וסדר',
    manageRooms: 'ניהול חדרים', roomOrder: 'סדר החדרים', orderHomeAssistant: 'הסדר של Home Assistant',
    orderAlphabetical: 'לפי שם', orderCustom: 'סדר מותאם אישית', showRoom: 'הצגת חדר',
    roomContents: 'תכולת החדר', hideDevice: 'הסתרת מכשיר', showDevice: 'הצגת מכשיר',
    roomContentsSearch: 'חיפוש מכשיר בחדר הזה', roomContentsVisibility: 'תצוגת מכשירים',
    roomContentsAll: 'הכול', roomContentsVisible: 'מוצגים', roomContentsHidden: 'מוסתרים',
    hiddenOnDashboard: 'מוסתר בדשבורד הזה', hiddenInRoom: 'מוסתר בחדר הזה',
    hiddenInRoomPanel: 'מוסתר בחלונית החדר',
    roomToAdd: 'חדרים זמינים', addRoom: 'הצגת חדר', createRoom: 'חדר חדש לדשבורד',
    newRoomName: 'שם החדר החדש', newRoomHint: 'החדר יופיע בדשבורד הזה בלבד.',
    finishNewRoom: 'צרו את החדר או בטלו את היצירה לפני שמירת הדשבורד.',
    roomName: 'שם החדר לתצוגה', roomToEdit: 'חדר להתאמה אישית', roomIcon: 'סמל החדר', defaultRoomIcon: 'סמל ברירת המחדל',
    roomTitleBreak: 'חלוקת שם החדר לשורות בפריסה הקלאסית', roomTitleAuto: 'גלישה לפי רוחב הכרטיס',
    roomControlDisplay: 'תצוגת מכשירים', roomControlDevice: 'מכשיר להתאמה אישית', roomControlName: 'שם המכשיר בחדר הזה',
    roomDevicePopupName: 'כותרת חלונית המכשיר',
    roomControlShow: 'הצגת שם המכשיר בחדר הזה', roomDeviceIcon: 'סמל המכשיר בחדר הזה', roomDeviceIconDefault: 'שימוש בסמל ברירת המחדל',
    roomPanelIconOptions: 'סמל נפרד לחלונית החדר', roomPanelIcon: 'סמל בחלונית החדר', roomPanelIconDefault: 'שימוש בסמל המשותף',
    roomInlineLight: 'הצגת בהירות וגוון אור בתוך החדר',
    roomCompactInlineLight: 'תצוגת בהירות וגוון בשורה אחת',
    roomNativeCoverHeader: 'פתיחת פרטי Home Assistant מכותרת התריס',
    roomDualLightDetail: 'הצגת שני המחוונים בפרטי התאורה',
    roomCompactLightReading: 'הצגת ערכים מדווחים בפקדי תאורה קומפקטיים',
    roomWhiteLightPresets: 'הצגת גווני לבן חם, ניטרלי וקר',
    roomNativeLightHold: 'פתיחת פרטי Home Assistant בלחיצה ארוכה על התאורה',
    roomApplianceTile: 'הצגה כאריח מכשיר חשמלי',
    roomBoilerQuickPower: 'הפעלה מהירה של הדוד',
    roomBoilerQuickPowerHint: 'לחיצה קצרה להפעלה או לכיבוי ידני. לחיצה ארוכה לבחירת משך הטיימר.',
    roomBoilerScheduleEntry: 'פתיחת תזמון מכותרת כרטיס הדוד בחדר',
    roomClimatePower: 'הצגת כפתור הפעלה וכיבוי מהיר למזגן',
    roomCompactClimateControls: 'סידור פקדי המזגן בשורה קומפקטית',
    climatePresetShortcut: 'קיצור לתוכנית מזגן', climatePresetNone: 'ללא קיצור', climatePresetLabel: 'שם הקיצור',
    climatePresetIcon: 'סמל הקיצור', climatePresetHighlight: 'הדגשה כשהמזגן מדווח על תוכנית זו',
    climatePresetHighlightDefault: 'כשתוכנית הקיצור פעילה', climatePresetUnavailable: 'תוכנית לא זמינה',
    climatePresetShortcutOnly: 'הצגת קיצור התוכנית בלבד',
    roomPanelShow: 'הצגת המכשיר בחלונית החדר', roomPanelHint: 'לגישה מהירה ממסך הבית, הוסיפו את המכשיר בהגדרה קיצורים בחדרים.',
    roomHomeActivity: 'הצגת פעילות המכשיר בכרטיס החדר במסך הבית',
    lightCount: 'תאורה שנכללת במונה החדר', lightCountHint: 'כשלא מסומן אף פריט, המונה כולל את כל התאורה בחדר.',
    lightCountReset: 'חזרה לספירת תאורה אוטומטית',
    roomShutdown: 'מכשירים לכיבוי דרך סמל החדר',
    roomShutdownHint: 'בחרו אילו מכשירים יכבו בלחיצה על סמל החדר. כשהרשימה ריקה, לחיצה על הסמל פותחת את החדר.',
    roomShutdownReset: 'הסרת פעולת הכיבוי מהסמל',
    newRoom: 'יצירת חדר', customRoom: 'חדר בדשבורד', deleteRoom: 'מחיקת חדר מהדשבורד',
    noRooms: 'עדיין אין חדרים להתאמה.',
    moveUp: 'העברה למעלה', moveDown: 'העברה למטה', hideRoom: 'הסתרת חדר',
    automaticDevices: 'בחירה אוטומטית', manualDevices: 'בחירת מכשירים וסדר',
    roomDevices: 'מכשירים בחדר', deviceToAdd: 'מכשירים זמינים', addDevice: 'הוספת מכשיר',
    roomGroupControls: 'שליטה קבוצתית בחדר', roomGroupControlsAuto: 'אוטומטית',
    roomGroupControlsShow: 'הצגת שליטה קבוצתית', roomGroupControlsHide: 'הסתרת שליטה קבוצתית',
    extraRoomDevices: 'מכשירים נוספים',
    extraRoomDeviceHint: 'מכשירים חדשים באזור הזה ימשיכו להופיע בחדר אוטומטית. מכשיר שיוצג כאן יישאר גם בחדרים האחרים שלו.',
    addExtraRoomDevice: 'הצגה גם בחדר הזה', noExtraRoomDevices: 'אין מכשירים נוספים.',
    roomDeviceSearch: 'חיפוש מכשיר להוספה',
    roomDeviceMove: 'לאחר השמירה המכשיר יעבור בדשבורד מחדר {room} לחדר הזה.',
    roomDeviceKeep: 'לאחר השמירה המכשיר יישאר ב־{rooms} ויופיע גם בחדר הזה.',
    keepInAutomaticRoom: 'להשאיר גם בחדר האוטומטי',
    roomDeviceEmpty: 'החדר הקודם יוסתר כל עוד הוא ריק.',
    readOnlyRoom: 'הצגת מצב בלבד למכשירים שנבחרו',
    applianceBadges: 'חיווי פעילות מכשירים', applianceKind: 'מכשיר', saveAppliance: 'שמירת חיווי', removeAppliance: 'הסרת חיווי',
    applianceMissing: 'בחרו את מקורות הנתונים הנדרשים לשמירת החיווי.',
    applianceFields: { operation_entity: 'מצב פעולה', finish_entity: 'זמן סיום צפוי',
      power_entity: 'מצב הפעלה', done_entity: 'חיישן סיום', progress_entity: 'התקדמות (%)',
      boiler_entity: 'דוד בחדר הזה', started_at_entity: 'עזר תאריך ושעת הפעלת הדוד',
      vacuum_entity: 'ישות שואב רובוטי', status_entity: 'חיישן מצב מפורט של השואב',
      cleaning_entity: 'חיישן בינארי לניקוי', mop_mode_entity: 'מצב שטיפה' },
    roomCompactMedia: 'הצגת פקדי מדיה קומפקטיים בחדר',
    roomCompactDevice: 'הצגה ככרטיס מכשיר קומפקטי',
    roomMediaLink: 'פתיחה בלחיצה ארוכה על מכשיר מדיה', roomMediaNone: 'ללא חלונית', roomMediaDefault: 'מדיה',
    roomTemperatureSource: 'טמפרטורה בכרטיס הבית', roomTemperatureAuto: 'אוטומטי',
    roomTemperatureGraph: 'גרף טמפרטורה קומפקטי', roomTemperatureGraphColor: 'צבע קו הגרף',
    roomTemperatureFallback: 'מקור גיבוי לטמפרטורת החדר', roomTemperatureNoFallback: 'ללא גיבוי',
    roomVacuumLink: 'חלונית השואב', roomVacuumDefault: 'שואב',
    roomVacuumGesture: 'פתיחת חלונית השואב באמצעות', roomVacuumTap: 'לחיצה', roomVacuumHold: 'לחיצה ארוכה',
    roomVacuumDisplay: 'פקדי השואב בחדר', roomVacuumAll: 'כל הפקדים הזמינים',
    roomVacuumCleaning: 'פקדי ניקוי', roomVacuumTile: 'אריח מצב',
    roomVacuumSummary: 'נתוני מצב השואב', roomVacuumNoReading: 'ללא',
    roomVacuumReadings: {status_entity:'חיישן מצב', battery_entity:'חיישן סוללה',
      progress_entity:'חיישן התקדמות', cleaning_entity:'חיווי ניקוי פעיל'},
    sections: 'קבוצות בחדר', sectionMode: 'סידור הקבוצות', automaticSections: 'קיבוץ אוטומטי',
    roomTemplates: 'פריסות חדר', roomTemplateRoom: 'חדר לסידור', roomTemplateChoice: 'תבנית פריסה',
    roomTemplateChoose: 'בחירת פריסה', roomTemplateNoDevice: 'אין מכשיר תואם בחדר הזה',
    roomTemplateDaily: 'שליטה יומיומית', roomTemplateComfort: 'נוחות ומדידות', roomTemplateAccess: 'כניסה ואבטחה',
    roomTemplateCopy: 'שימוש בפריסה של', roomTemplateSkip: 'השארה בקיבוץ האוטומטי',
    roomTemplateHint: 'בחרו פריסה ובדקו אילו מכשירים מהחדר יופיעו בכל קבוצה. שאר המכשירים נשארים בקיבוץ האוטומטי.',
    roomTemplateReplace: 'החלפת הקבוצות הקיימות בחדר הזה', roomTemplateCreate: 'יצירת קבוצות', roomTemplateReplaceAction: 'החלפת קבוצות',
    roomTemplateEmpty: 'אין קבוצות בפריסה הזו שאפשר למלא בחדר.',
    roomTemplateApplied: 'הפריסה נוספה לטיוטת הדשבורד.',
    roomTemplateNeedsRoom: 'כדי להתחיל, שייכו מכשירים לחדר ב־Home Assistant או צרו חדר עם מכשירים.',
    roomTemplateChanged: 'החדר או המכשירים שבו השתנו. בדקו שוב את הפריסה.',
    manualSections: 'סידור ידני של הקבוצות',
    editSection: 'קבוצה לעריכה', addSection: 'הוספת קבוצה', removeSection: 'מחיקת קבוצה',
    sectionType: 'סוג הקבוצה', sectionTitle: 'כותרת הקבוצה', sectionDevice: 'מכשיר בחדר',
    coverSectionLayout: 'פריסת כרטיסי התריסים', deviceSectionLayout: 'פריסת כרטיסי המכשירים',
    sectionColumnsAuto: 'אוטומטית', sectionColumnsTwo: 'שני טורים כשיש מקום',
    sectionTileStatusAttention: 'הצגת מצב בכרטיס רק בזמן שליחת פקודה או כשהמכשיר לא זמין',
    addToSection: 'העברה לקבוצה זו', removeFromSection: 'הסרה מהקבוצה', sectionEmpty: 'אין מכשירים בקבוצה זו.',
    noDevices: 'לא נבחרו מכשירים.', noMatches: 'לא נמצאו מכשירים מתאימים', missing: 'לא זמין',
    discovery: 'בחירת מכשירים אוטומטית', controls: 'מכשירים נשלטים בלבד', allDevices: 'כל המכשירים הנתמכים',
    appearance: 'הגדרות מראה משותפות', background: 'רקע', layout: 'שמות חדרים', shape: 'צורת כפתורים',
    wideAlignment: 'הצמדת הדשבורד לשמאל במסכים רחבים',
    appearanceSync: 'שמירה מיידית של בחירות מנהל הבית לכל הבית',
    appearanceHelpers: 'עזרים למראה משותף', appearanceSetting: 'הגדרה לשיתוף',
    appearanceHelper: 'עזר לבחירת אפשרות', appearanceNotShared: 'שימוש מקומי',
    appearanceHelperHint: 'התאימו את אפשרויות העזר להגדרות הדשבורד. משתמשים עם גישה לעזר יוכלו לשתף את הבחירות האלה.',
    appearanceHelperEmpty: 'העזר הזה אינו מדווח על אפשרויות.',
    sharedWallpaper: 'תמונות משותפות', sharedWallpaperItem: 'רקע משותף', newWallpaper: 'תמונה חדשה',
    wallpaperName: 'שם התמונה', wallpaperPath: 'נתיב התמונה המקומית', wallpaperPreview: 'נתיב תמונה ממוזערת (לא חובה)',
    wallpaperHint: 'בחרו תמונה ש־Home Assistant מגיש בנתיב שמתחיל ב־‎/local/‎.',
    addWallpaper: 'הוספת תמונה', updateWallpaper: 'עדכון תמונה', removeWallpaper: 'הסרת תמונה',
    invalidWallpaperPath: 'הזינו נתיב מקומי לקובץ JPG, PNG, WebP או AVIF שמתחיל ב־‎/local/‎.',
    toolbar: 'סרגל ומסכים נוספים', fullscreen: 'הסתרת סרגל Home Assistant בדשבורד הזה',
    popupLinks: 'קישורים לחלוניות', popupLinkEntry: 'קישור לעריכה', popupLinkNew: 'קישור חדש לחלונית',
    popupLinkFragment: 'מקטע הקישור הישן', popupLinkDestination: 'יעד הקישור', popupLinkChoose: 'בחירת יעד',
    popupLinkClose: 'יעד בסגירה', popupLinkHome: 'מסך הבית של הדשבורד',
    popupLinkRooms: 'חדרים', popupLinkDevices: 'מכשירים בחדרים', popupLinkScreens: 'מסכים', popupLinkUnavailable: 'היעד אינו זמין',
    popupLinkAdd: 'הוספת קישור', popupLinkUpdate: 'עדכון הקישור', popupLinkRemove: 'הסרת הקישור',
    popupLinkInvalid: 'יש להזין רק את המקטע מהכתובת הישנה, למשל #old-room.',
    popupLinkConflict: 'המקטע הזה כבר פותח חלונית בדשבורד.',
    popupLinkSelect: 'בחרו חלונית זמינה בדשבורד הזה.', popupLinkLimit: 'הגעתם למספר המרבי של קישורים לחלוניות בדשבורד.',
    boilerTimerWithDetails: 'הצגת טיימר הדוד לצד התזמון או ההיסטוריה',
    boilerDetailPreference: 'בורר משותף לתזמון ולהיסטוריה',
    boilerDetailPreferenceHint: 'בחרו מתג עזר ייעודי. כשהוא פועל תוצג ההיסטוריה וכשהוא כבוי יוצג התזמון.',
    boilerDetailPreferenceError: 'בחרו מתג עזר זמין שמיועד לתצוגה הזו בלבד.',
    scheduleSave: 'סקריפט לשמירת תזמון הדוד (אופציונלי)', scheduleDelete: 'סקריפט למחיקת תזמון הדוד (אופציונלי)',
    classic: 'לצד הכפתורים', header: 'בראש הכרטיס', soft: 'מעוגל', circle: 'עיגול', square: 'ריבוע',
    devices: 'הצגת מכשירים', hidden: 'הסתרת מכשירים', included: 'הוספת ישויות נוספות',
    overview: 'מבט על הבית', overviewDevices: 'מכשירים וחיישנים לתצוגה',
    overviewHint: 'בחרו מה יוצג במבט על הבית, למשל מנעול, אנשים, יומן או חיישן צריכת חשמל.',
    shortcuts: 'קיצורים בחדרים', shortcutRoom: 'חדר', automaticShortcuts: 'בחירת קיצורים אוטומטית',
    shortcut: 'קיצור', shortcutHint: 'אפשר לבחור עד שישה מכשירים לפי סדר התצוגה.',
    homeHeaterCutoff: 'כיבוי אוטומטי של התנור', homeHeaterCutoffHint: 'בחרו באוטומציה שמתחילה את הטיימר של התנור כשהממסר מופעל מחוץ לטיימר.',
    heaterPopupQuickPower: 'הפעלה וכיבוי דרך סמל התנור בחלונית',
    shortcutPower: 'לחיצה קצרה', shortcutPowerDevice: 'הפעלה וכיבוי בלחיצה קצרה · {name}',
    shortcutDetails: 'פעולה בלחיצה ארוכה', shortcutDetailsDevice: 'פתיחת פרטי מכשיר בלחיצה ארוכה · {name}',
    shortcutDestination: 'יעד לחיצה ארוכה · {name}', shortcutBayitDetails: 'פרטי המכשיר בבית 9',
    shortcutNativeDetails: 'פרטי המכשיר ב־Home Assistant', shortcutPanel: 'מסך · {name}',
    noShortcutRooms: 'הוסיפו מכשיר לחדר שמוצג בדשבורד כדי לבחור קיצורים.',
    profiles: 'שליטה בדוד ובתנורים', entity: 'מכשיר חימום', kind: 'סוג בקר',
    heater: 'תנור חימום', boiler: 'דוד או מחמם מים', displayName: 'שם לתצוגה',
    climate: 'מזגן או תרמוסטט', swingFallback: 'תצוגה כשאין דיווח על נדנוד אנכי', timerSource: 'מקור הטיימר', serverTimer: 'טיימר או סקריפט של Home Assistant',
    simpleTimer: 'Simple Timer', simpleTimerDevice: 'חיישן Simple Timer', simpleTimerTarget: 'המכשיר שמקושר ל־Simple Timer',
    timerLinkError: 'בחרו חיישן Simple Timer שמקושר למכשיר החימום הזה או לפקד שמפעיל אותו.',
    timerTargetMismatch: 'Simple Timer מדווח על {device}. כדי להשתמש בפקדי הטיימר, היעד צריך להתאים.',
    idleZeroDuration: 'אפשרות להשאיר את משך הטיימר ללא בחירה (0 דקות)',
    runningSliderStop: 'הצגת כפתור עצירה ליד מחוון הזמן כשהטיימר פועל',
    dailyUsage: 'חיישן שימוש יומי', allowDailyUsageReset: 'אפשרות לאפס את מונה השימוש היומי הזה', presets: 'הגדרות דקות מהירות', presetError: 'בחרו דקות בטווח ובמרווח שנקבעו.',
    levelSteps: 'מספר דרגות החימום', levelRead: 'משוב על דרגת החימום', levelSelect: 'סקריפט לבחירת עוצמה',
    levelSelectError: 'הגדירו 2–12 דרגות חימום ובחרו את העזר שמדווח על העוצמה עבור הסקריפט.',
    levelActivity: 'סקריפט נוסף לחיווי שינוי עוצמה', levelActivityHint: 'מציג שינויי עוצמה שהתחילו מבקר אחר או מאוטומציה.',
    levelPreselect: 'עזר לעוצמה בהפעלה הבאה',
    levelPreselectHint: 'בחרו עזר שהתנור קורא בהפעלה וששינוי הערך שלו אינו שולח פקודה למכשיר.',
    levelPreselectError: 'הגדירו 2–12 דרגות חימום ובחרו Simple Timer שמקושר למתג התנור.',
    start: 'סקריפט הפעלה עם זמן', stop: 'סקריפט כיבוי', timer: 'טיימר', none: 'ללא',
    level: 'ישות עוצמת חימום', durationField: 'שדה משך', min: 'זמן מינימלי בדקות', max: 'זמן מקסימלי בדקות',
    step: 'מרווח בחירה בדקות', add: 'הוספת בקר', save: 'שמירת בקר', edit: 'עריכה',
    finishProfile: 'שמרו את הבקר או בטלו את השינויים בו לפני שמירת הדשבורד.',
    remove: 'הסרה', clear: 'ביטול', choose: 'בחירת מכשיר',
    invalid: 'בחרו מכשיר חימום לפני השמירה.',
    profileInUse: 'כבר מוגדר בקר',
    profileConflict: 'למכשיר הזה כבר מוגדר בקר. כדי לשנות את ההגדרות שלו, ערכו את הבקר הקיים.',
    hint: 'בחרו את הישויות שכבר שולטות במכשיר ב־Home Assistant. לחימום מתוזמן, השתמשו בסקריפט שפועל בשרת.',
    units: 'דקות', searchable: 'סינון ישויות',
  },
};

const ROOM_SECTION_TYPES = ['lights', 'covers', 'climate', 'heating', 'sensors', 'devices',
  'garage', 'weather', 'security', 'media', 'vacuum', 'laundry'];

const CSS = '\
:host { display: block; color: var(--primary-text-color); }\
form { display: grid; gap: 14px; padding-block: 8px; }\
label.field { display: grid; gap: 6px; min-width: 0; font-weight: 600; }\
input:not([type=checkbox]),select,textarea { width: 100%; box-sizing: border-box; min-height: 44px; border: 1px solid var(--divider-color,#999); border-radius: 8px; padding: 8px 10px; font: inherit; color: inherit; background: var(--card-background-color,#fff); }\
input[type=checkbox] { inline-size: 18px; block-size: 18px; flex: none; margin-inline: 0 9px; }\
input,select,button,summary { accent-color: var(--primary-color,#03a9f4); }\
select[multiple] { min-height: 106px; }\
label.check { min-block-size: 42px; display: flex; align-items: center; }\
details,fieldset { border: 1px solid var(--divider-color,#999); border-radius: 10px; padding: 8px 12px 12px; min-inline-size: 0; }\
summary { padding-block: 8px; min-block-size: 24px; font-weight: 650; cursor: pointer; }\
.stack { display: grid; gap: 12px; margin-block-start: 8px; }\
.appearance-helper-options > .field > span { white-space: pre-wrap; overflow-wrap: anywhere; }\
.grid { display: grid; gap: 10px; grid-template-columns: repeat(2,minmax(0,1fr)); }\
.actions,.record { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }\
.record { padding-block: 5px; border-block-end: 1px solid var(--divider-color,#999); }\
.record span { flex: 1; overflow-wrap: anywhere; }\
button { min-height: 42px; border-radius: 8px; border: 1px solid var(--primary-color,#0277bd); color: var(--primary-text-color); background: var(--card-background-color,#fff); cursor: pointer; padding: 6px 10px; font: inherit; }\
[hidden] { display: none !important; }\
p { margin: 0; color: var(--secondary-text-color); font-size: .95em; }\
.error { color: var(--error-color,#b00020); }\
:focus-visible { outline: 2px solid var(--primary-color,#03a9f4); outline-offset: 2px; }\
@media (max-width: 340px) { .grid { grid-template-columns: minmax(0,1fr); } }';

const ROOM_CSS = `
.room-list { display: grid; margin: 0; padding: 0; list-style: none; }
.room-entry { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 6px; align-items: center; padding-block: 6px; border-block-end: 1px solid var(--divider-color,#999); }
.room-entry:last-child { border-block-end: 0; }
.room-entry-name { min-inline-size: 0; overflow-wrap: anywhere; }
.room-entry-name small { display: block; color: var(--secondary-text-color); font-size: .8em; margin-block-start: 2px; }
.room-entry-buttons { display: flex; gap: 4px; }
.room-entry-buttons button { min-inline-size: 44px; block-size: 44px; padding: 0 5px; }
.room-entry-buttons button ha-icon { --mdc-icon-size: 20px; pointer-events: none; }
.room-entry-buttons button:disabled, .room-add button:disabled { cursor: default; opacity: .45; }
.room-add { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 8px; align-items: end; }
.room-add button { min-block-size: 44px; }
.room-panel-links { display: contents; }
.room-add-hint { overflow-wrap: anywhere; }
.room-add-hint:not(:empty) { margin-block-start: 6px; }
.room-choice-heading { margin: 3px 0 0; font-size: 1em; }
.room-danger { justify-self: start; color: var(--error-color,#b00020); border-color: currentColor; }
.room-layout-group { display: grid; gap: 8px; }
.room-layout-group legend { max-inline-size: 100%; overflow-wrap: anywhere; }
.room-layout-status:empty { display: none; }
@media (max-width: 340px) {
  .room-add { grid-template-columns: minmax(0,1fr); }
  .room-add button { justify-self: start; }
}
`;

const GLASS_EDITOR_CSS = `
:host(.setup-editor) :is(input:not([type=checkbox]), select, textarea, button) {
  background-color: transparent;
  border-color: var(--setup-control-line);
  border-radius: 12px;
}
:host(.setup-editor) :is(details, fieldset) {
  border-color: var(--setup-divider);
  border-radius: 14px;
}
:host(.setup-editor) :is(.room-entry, .record) { border-color: var(--setup-divider); }
:host(.setup-editor) :is(input, select, button, summary) { accent-color: currentColor; }
:host(.setup-editor) :focus-visible { outline-color: var(--setup-focus); outline-offset: 2px; }
:host(.setup-editor) .room-danger { border-color: currentColor; }
:host(.setup-editor) button:not(:disabled):hover { background-color: rgb(255 255 255 / 12%); }
@media (max-width: 600px), (any-pointer: coarse) {
  :host(.setup-editor) :is(input:not([type=checkbox]), select, textarea) {
    font-size: max(16px, 1em);
  }
}
@media (prefers-contrast: more) {
  :host(.setup-editor) :is(input:not([type=checkbox]), select, textarea, button) {
    border-color: currentColor;
  }
}
`;

const SETUP_INDEX_CSS = `
.setup-index { gap: 16px; }
.setup-category { display: grid; gap: 8px; min-inline-size: 0; }
.setup-category-heading { margin: 0; font-size: .93em; font-weight: 650; }
.setup-index-fields {
  display: grid; gap: 8px 10px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
}
:host(.setup-editor) .setup-index-language { position: relative; }
:host(.setup-editor) .setup-index-language select {
  appearance: none; background: transparent; padding-inline-end: 34px;
}
:host(.setup-editor) .setup-index-language::after {
  content: ''; position: absolute; pointer-events: none;
  inset-inline-end: 15px; inset-block-end: 20px; inline-size: 6px; block-size: 6px;
  border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(45deg);
}
.setup-index-menu { border: 1px solid var(--setup-divider, var(--divider-color, #999)); border-radius: 14px; }
.setup-index-menu > details { border: 0; border-radius: 0; padding: 0 12px; }
:host(.setup-editor) .setup-index-menu > details { border-radius: 0; }
.setup-index-menu > details + details { border-block-start: 1px solid var(--setup-divider, var(--divider-color, #999)); }
.setup-index-menu > details[open] { padding-block-end: 12px; }
.setup-index-menu > details > summary { box-sizing: border-box; min-block-size: 44px; padding-block: 12px; }
`;

const COMPACT_EDITOR_CSS = `
@media (max-width: 430px) {
  form { min-inline-size: 0; gap: 8px; padding-block: 4px; }
  form:focus-visible { outline: none; }
  :is(.stack, .record, .actions, .setup-index-menu) { min-inline-size: 0; }
  .stack { gap: 7px; margin-block-start: 4px; }
  :is(details, .stack) > .stack { margin-block-start: 0; }
  .grid, .actions, .record { gap: 6px; }
  label.field { gap: 4px; }
  :is(.field > span, summary, legend, button, p, small) { overflow-wrap: anywhere; }
  :is(input:not([type=checkbox]), select, textarea, fieldset) { min-inline-size: 0; max-inline-size: 100%; }
  :host(.setup-editor) select { appearance: none; -webkit-appearance: none; }
  :host(.setup-editor) select option { background: var(--card-background-color,#fff); color: var(--primary-text-color); }
  :host(.setup-editor) label.field:has(> select:not([multiple]):last-child) { position: relative; }
  :host(.setup-editor) label.field > select:not([multiple]) { padding-inline-end: 30px; }
  :host(.setup-editor) label.field:has(> select:not([multiple]):last-child)::after {
    content: ''; position: absolute; pointer-events: none; color: currentColor;
    inset-inline-end: 13px; inset-block-end: 20px; inline-size: 6px; block-size: 6px;
    border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg);
  }
  :is(button, summary, label.check) { min-block-size: 44px; box-sizing: border-box; }
  button { min-inline-size: 44px; max-inline-size: 100%; padding-inline: 8px; }
  summary { padding-block: 10px; }
  details { padding: 0 7px; }
  details[open] { padding-block-end: 7px; }
  fieldset { margin-inline: 0; padding: 7px; }
  legend { max-inline-size: 100%; }
  input[type=checkbox] { margin-inline-end: 7px; }
  :focus-visible { outline-offset: -2px; }
  .room-entry { gap: 4px; padding-block: 3px; }
  .room-entry-buttons { gap: 2px; }
  .room-add { gap: 5px; }
  .room-layout-group { gap: 6px; }
  .setup-index { gap: 10px; }
  .setup-category { gap: 5px; }
  .setup-category-heading { padding-inline: 2px; }
  .setup-index-fields { gap: 6px; }
  .setup-index-menu > details { padding-inline: 7px; }
  .setup-index-menu > details[open] { padding-block-end: 7px; }
  .setup-index-menu > details > summary { padding-block: 10px; }
}
@media (min-width: 341px) and (max-width: 430px) {
  .room-add { grid-template-columns: minmax(0,1fr) fit-content(42%); }
}
`;

function configuredIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' && id.trim()))] : [];
}

function preferredOrder(items, previous) {
  const ids = items.filter(item => !item.fixed).map(item => item.id);
  const ordered = new Set(ids);
  return [...ids, ...configuredIds(previous).filter(id => !ordered.has(id))];
}

function moveItem(items, index, shift) {
  const copy = [...items];
  const next = index + shift;
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
}

function orderedList(items, change, words, removeLabel, protectLast = false, key = '', canReorder = true, visibility) {
  return node('ul', { className: 'room-list' }, items.map((item, index) => {
    const action = (symbol, actionLabel, disabled, actionKey, handler) => {
      const control = button(symbol, handler);
      control.setAttribute('aria-label', actionLabel + ' · ' + item.name);
      control.title = actionLabel;
      control.disabled = disabled;
      control.dataset.roomFocus = key + ':' + item.id + ':' + actionKey;
      return control;
    };
    const visibilityButton = () => {
      const control = action('', item.hidden ? visibility.showLabel : removeLabel, false, 'visibility', () =>
        visibility.toggle(item.id, !item.hidden, key + ':' + item.id + ':visibility'));
      const icon = node('ha-icon', { icon: item.hidden ? 'mdi:eye-off-outline' : 'mdi:eye-outline' });
      icon.setAttribute('aria-hidden', 'true');
      control.append(icon);
      return control;
    };
    return node('li', { className: 'room-entry' }, [
      node('span', { className: 'room-entry-name' }, [
        item.name,
        ...(item.secondary ? [node('small', { textContent: item.secondary })] : []),
      ]),
      node('span', { className: 'room-entry-buttons' }, [
        ...(canReorder ? [
          action('↑', words.moveUp, index === 0 || item.fixed || items[index - 1]?.fixed, 'up',
            () => change(moveItem(items, index, -1), key + ':' + item.id + ':up')),
          action('↓', words.moveDown, index === items.length - 1 || item.fixed || items[index + 1]?.fixed, 'down',
            () => change(moveItem(items, index, 1), key + ':' + item.id + ':down')),
        ] : []),
        visibility ? visibilityButton() : action('×', removeLabel, protectLast && items.length === 1, 'remove', () =>
          change(items.filter(entry => entry.id !== item.id))),
      ]),
    ]);
  }));
}

function addPicker(label, options, actionLabel, emptyLabel, add) {
  const input = select([['', emptyLabel], ...options], '');
  const action = button(actionLabel, () => { if (input.value) add(input.value); });
  action.disabled = true;
  input.addEventListener('change', () => { action.disabled = !input.value; });
  return { input, action, wrapper: node('div', { className: 'room-add' }, [field(label, input), action]) };
}

function entityArea(hass, id) {
  const entry = hass.entities?.[id];
  const device = hass.devices?.[entry?.device_id ?? entry?.di];
  return entry?.area_id ?? entry?.ai ?? device?.area_id ?? device?.ai;
}

function nativeAreaNames(hass) {
  return new Map(Object.entries(hass.areas ?? {}).map(([id, area]) => [area.area_id ?? id, area.name ?? id]));
}

function distinctEditorLabels(items, identifiers) {
  const groups = new Map();
  const labels = new Map();
  for (const { id, name } of items) {
    labels.set(id, name);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(id);
  }
  const used = new Set(groups.keys());
  for (const name of [...groups.keys()].sort()) {
    const ids = groups.get(name);
    if (ids.length < 2) continue;
    // Use immutable IDs so suffixes stay the same after reordering or reloading.
    for (const id of ids.sort()) {
      const identifier = identifiers.get(id);
      const base = identifier && identifier !== name ? name + ' · ' + identifier : name;
      let label = base;
      for (let number = 1; used.has(label); number++) label = base + ' · ' + number;
      labels.set(id, label);
      used.add(label);
    }
  }
  return labels;
}

function distinctEntityLabels(ids, nameOf) {
  return distinctEditorLabels(ids.map(id => ({ id, name: nameOf(id) || id })),
    new Map(ids.map(id => [id, id])));
}

function node(name, properties = {}, children = []) {
  const element = Object.assign(document.createElement(name), properties);
  element.append(...children);
  return element;
}

function checkbox(text, checked, change) {
  const input = node('input', { type: 'checkbox', checked });
  input.addEventListener('change', () => change(input.checked));
  return node('label', { className: 'check' }, [input, text]);
}

function option(id, name) {
  return node('option', { value: id, textContent: name });
}

function select(opts, value) {
  const input = node('select', {}, opts.map(([id, name]) => option(id, name)));
  input.value = value;
  return input;
}

let nextLabel = 0;
function field(text, input) {
  const label = node('span', { id: 'bayit9-editor-label-' + ++nextLabel, textContent: text });
  input.setAttribute('aria-labelledby', label.id);
  return node('label', { className: 'field' }, [label, input]);
}

function focusSetting(control, { keepTextFocus = false } = {}) {
  if (!control) return;
  const textEntry = control.matches('textarea, input:is(:not([type]),[type=text],[type=search],[type=number],[type=tel],[type=url],[type=email],[type=password])');
  const focusCaption = textEntry && !keepTextFocus;
  const target = focusCaption ? control.closest('label.field')?.firstElementChild : control;
  if (!target) return;
  if (focusCaption) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function button(text, click) {
  const item = node('button', { type: 'button', textContent: text });
  item.addEventListener('click', click);
  return item;
}

function entityOptions(hass, domains) {
  return Object.entries(hass.states ?? {})
    .filter(([id]) => !domains || domains.has(id.split('.')[0]))
    .map(([id, state]) => {
      const name = state.attributes?.friendly_name;
      return [id, name && name !== id ? name + ' · ' + id : id];
    })
    .sort((a, b) => a[1].localeCompare(b[1]));
}

function disclosure(text, open, onToggle, children) {
  const summary = node('summary', { textContent: text });
  const lazy = typeof children === 'function';
  let contents = lazy ? (open ? children() : undefined) : children;
  const details = node('details', { open }, [summary, ...(contents ?? [])]);
  const sync = expanded => {
    onToggle(expanded);
    if (!lazy) return;
    if (expanded && details.childNodes.length === 1) {
      contents ??= children();
      details.append(...contents);
    } else if (!expanded && contents) {
      // Keep detached controls so their in-progress values survive reopening.
      for (const child of contents) child.remove();
    }
  };
  summary.addEventListener('click', () => sync(!details.open));
  details.addEventListener('toggle', () => { if (details.isConnected) sync(details.open); });
  return details;
}

function nativeLightEffects(device, states) {
  return [...new Set(getDeviceModel(device, states).actions.set_effect?.options)];
}

export class Bayit9StrategyEditor extends HTMLElement {
  #hass = {};
  #config = { type: 'custom:' + STRATEGY_NAME };
  #open = {};
  #toolbarView = {};
  #toolbarContext;
  #lightEffectEntity = '';
  #lightEffectGroup = 0;
  #refreshLightEffects;
  #scriptRegistry = createScriptRegistry(() => this.#refreshLightEffects?.());
  #refreshAppearanceHelpers;
  #appearanceHelperSetting = 'background';
  #appearanceHelperDrafts = new Map();
  #profileEditing;
  #profileDraftBody;
  #shortcutRoom;
  #refreshShortcutRoutes;
  #refreshRoomPanelLinks;
  #roomEditing;
  #roomContext;
  #roomLayoutRoom;
  #roomLayoutDrafts = new Map();
  #roomLayoutMessage;
  #roomContentsViews = new Map();
  #roomControlEditing = new Map();
  #sectionEditing;
  #manualSectionDrafts = new Map();
  #editedSectionHeading;
  #applianceRooms = new Map();
  #roomDeviceQuery = '';
  #newRoomName = '';
  #lastConfig;
  #registryRefreshPending = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).addEventListener('focusout', () => {
      if (!this.#registryRefreshPending) return;
      requestAnimationFrame(() => {
        if (this.#registryRefreshPending && !this.shadowRoot.activeElement) this.render();
      });
    });
  }

  set hass(value) {
    const previous = this.#hass;
    this.#hass = value ?? {};
    if (previous.areas !== this.#hass.areas || previous.entities !== this.#hass.entities || previous.devices !== this.#hass.devices
        || previous.floors !== this.#hass.floors || (!this.#registryRefreshPending &&
          stateInventoryChanged(previous.states, this.#hass.states))
        || (previous.locale?.language ?? previous.language) !== (value?.locale?.language ?? value?.language)) {
      // Removing a focused control can dispatch a change and rebuild the editor again.
      // Let the field finish editing before replacing the form.
      if (this.shadowRoot.activeElement) this.#registryRefreshPending = true;
      else this.render();
    } else {
      this.#refreshLightEffects?.();
      this.#refreshAppearanceHelpers?.();
    }
  }

  setConfig(config) {
    this.#config = { type: 'custom:' + STRATEGY_NAME, ...config };
    const serialized = JSON.stringify(this.#config);
    if (serialized !== this.#lastConfig) {
      this.#appearanceHelperDrafts.clear();
      this.#manualSectionDrafts.clear();
      this.#roomLayoutDrafts.clear();
      this.#roomLayoutMessage = undefined;
      this.#toolbarView.panelContentsDrafts?.clear();
      this.#lastConfig = serialized;
      this.render();
    }
  }

  openRooms({ create = false, roomId, focus = 'name', manage = false } = {}) {
    this.#toolbarContext = undefined;
    this.#roomContext = undefined;
    this.#open.rooms = true;
    if (focus === 'templates') {
      this.#roomContext = 'templates';
      this.#roomEditing = roomId;
      this.#renderRoomChange('room-layout-heading');
      return true;
    }
    if (manage) {
      this.#roomContext = 'manage';
      this.#renderRoomChange('room-management');
      return true;
    }
    if (create) {
      this.#roomContext = 'create';
      this.#renderRoomChange('new-room-name');
      return true;
    }

    const selected = selectedRoomIds(this.#config);
    const contents = focus === 'contents';
    const room = roomId && dashboardRoomOptions(this.#config, this.#hass, { includeUnassigned: contents })
      .find(item => item.id === roomId && (selected === null || selected.includes(roomId) || item.unassigned));
    if (!room) {
      this.render();
      return roomId ? false : undefined;
    }

    if (this.#roomEditing !== room.id) this.#roomDeviceQuery = '';
    this.#roomEditing = room.id;
    if (contents) {
      this.#roomContext = 'contents';
      this.#renderRoomChange('room-contents');
      return true;
    }
    const editDevices = focus === 'devices' || focus === 'room-device-search';
    if (editDevices) {
      const override = this.#roomOverride(room.id);
      if (usesAutomaticRoomDevices(override, roomSections(override.sections), room.custom)) {
        this.#open.extraRoomDevices = true;
      }
    }
    this.#renderRoomChange(editDevices ? 'room-device-search' : 'room-name');
    return true;
  }

  openRoomShortcuts(roomId) {
    const language = languageFor(this.#config.locale, this.#hass);
    if (!discoverRooms(this.#config, this.#hass, language).some(room => room.id === roomId)) return false;

    this.#toolbarContext = undefined;
    this.#roomContext = undefined;
    this.#open.shortcuts = true;
    this.#shortcutRoom = roomId;
    const { automatic } = roomShortcutSettings(this.#config, roomId);
    this.#renderRoomChange(automatic ? 'room-shortcut-mode' : 'room-first-shortcut');
    return true;
  }

  openToolbar(target) {
    this.#roomContext = undefined;
    this.#toolbarContext = { target };
    this.#toolbarView = {};
    this.render();
    const form = this.shadowRoot.querySelector('[data-toolbar-context]');
    form?.focus({ preventScroll: true });
    return !target || Boolean(form?.querySelector('.toolbar-editor-detail'));
  }

  focusPendingRoom() {
    if (!this.#newRoomName.trim()) return false;
    const selector = '[data-new-room-editor]';
    let pane = this.shadowRoot.querySelector(selector);
    if (!pane) {
      if (this.#roomContext || this.#toolbarContext) this.openRooms({ create: true });
      else {
        this.#open.rooms = this.#open.newRoom = true;
        this.#renderRoomChange();
      }
      pane = this.shadowRoot.querySelector(selector);
    }
    if (pane) {
      if (pane.localName === 'details') pane.open = true;
      const hint = pane.querySelector('[data-room-save-hint]');
      hint.hidden = false;
      focusSetting(hint.firstElementChild);
    }
    return true;
  }

  focusPendingProfile() {
    const draft = this.#profileDraftBody;
    if (!draft || draft.editing !== this.#profileEditing || !draft.hasChanges()) return false;
    const pane = this.shadowRoot.querySelector('details[data-profile-editor]');
    const focus = () => this.#profileDraftBody?.focusDraft();
    if (pane && !pane.open) {
      pane.addEventListener('toggle', focus, { once:true });
      pane.open = true;
    } else focus();
    return true;
  }

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.#scriptRegistry.dispose();
  }

  #commit(change) {
    this.#config = { ...this.#config, ...change };
    this.#lastConfig = JSON.stringify(this.#config);
    this.dispatchEvent(new CustomEvent('config-changed', {
      detail: { config: this.#config }, bubbles: true, composed: true,
    }));
    if (Object.hasOwn(change, 'hidden_entities')) this.#refreshLightEffects?.(true);
    if (Object.hasOwn(change, 'hidden_entities') || Object.hasOwn(change, 'shared_wallpapers')) this.#refreshAppearanceHelpers?.();
    if (Object.hasOwn(change, 'toolbar') || Object.hasOwn(change, 'toolbar_overrides')) {
      this.#refreshShortcutRoutes?.();
      this.#refreshRoomPanelLinks?.();
    }
  }

  #commitRooms(change, focusKey) {
    this.#commit(change);
    this.#renderRoomChange(focusKey);
  }

  #renderRoomChange(focusKey, options) {
    // Replacing the form can reset scroll in the enclosing dashboard or Home Assistant dialog.
    const scrollPositions = [];
    for (let ancestor = this; ancestor; ancestor = ancestor.parentElement ?? ancestor.getRootNode().host) {
      if (ancestor.scrollTop) scrollPositions.push([ancestor, ancestor.scrollTop]);
    }
    this.render();
    for (const [ancestor, top] of scrollPositions) ancestor.scrollTop = top;
    if (!focusKey) return;
    const matches = [...this.shadowRoot.querySelectorAll('[data-room-focus]')];
    const focus = matches.find(item => item.dataset.roomFocus === focusKey && !item.disabled)
      ?? matches.find(item => !item.disabled && item.dataset.roomFocus === focusKey.replace(/:(up|down)$/, (_, direction) => direction === 'up' ? ':down' : ':up'));
    focusSetting(focus, options);
  }

  #roomOverride(room) {
    const list = this.#config.room_overrides ?? {};
    return Object.hasOwn(list, room) && list[room] && typeof list[room] === 'object' ? list[room] : {};
  }

  #commitRoomOverride(room, override, change = {}) {
    const next = { ...this.#config.room_overrides };
    if (Object.keys(override).length) next[room] = override;
    else delete next[room];
    this.#commit({ ...change, room_overrides: next });
  }

  #setRoomOverride(room, override, focusKey) {
    // These labels save in place so other controls retain focus. Keep the latest labels if a sibling is stale.
    const current = this.#roomOverride(room);
    const next = { ...override };
    for (const key of ['name', 'icon', 'device_popup_names', 'entity_names']) {
      if (Object.hasOwn(current, key)) next[key] = current[key];
      else delete next[key];
    }
    const heading = this.#editedSectionHeading;
    // The control that caused the heading to blur can still hold the previous section list.
    if (heading?.room === room && Array.isArray(next.sections)) {
      next.sections = roomSections(next.sections);
      const section = next.sections.find(item => item.id === heading.section);
      if (section) {
        if (heading.value) section.title = heading.value;
        else delete section.title;
      }
    }
    this.#commitRoomOverride(room, next);
    this.#renderRoomChange(focusKey);
  }

  #roomIconPicker(room, override, words, language) {
    const area = Object.entries(this.#hass.areas ?? {}).find(([id, item]) => (item.area_id ?? id) === room.id)?.[1];
    const picker = createIconKeyboard({
      document: this.ownerDocument,
      locale: language,
      label: words.roomIcon,
      value: normalizeRoomIcon(override.icon),
      fallback: normalizeRoomIcon(area?.icon) ?? 'mdi:home-outline',
      resetLabel: words.defaultRoomIcon,
      suggestions: Object.entries(ROOM_ICONS).map(([icon, names]) => ({ icon, name: names[language] })),
      onChange: icon => {
        const next = { ...this.#roomOverride(room.id) };
        if (icon === normalizeRoomIcon(next.icon)) return;
        if (icon) next.icon = icon;
        else delete next.icon;
        this.#commitRoomOverride(room.id, next);
      },
    });
    picker.trigger.dataset.roomFocus = 'room-icon';
    return picker.element;
  }

  #discoveredRoomMembers(id, language) {
    return dashboardRoomMemberships(this.#config, this.#hass, language, {
      includeLocallyHidden: true, includeHiddenRooms: true,
    }).find(room => room.id === id)?.entities ?? [];
  }

  #roomMembership(room, override, sections, language) {
    if (!usesAutomaticRoomDevices(override, sections, room.custom)) {
      return configuredIds(Array.isArray(override.entities) ? override.entities : sections?.flatMap(section => section.entities));
    }
    return this.#discoveredRoomMembers(room.id, language);
  }

  #roomTemplateRooms(language) {
    return discoverRooms({ ...this.#config, hidden_room_ids: [] }, this.#hass, language);
  }

  #roomTemplatesPanel(words, language, fixedRoomId, { heading = false } = {}) {
    const panel = node('section', { className: 'stack' });
    panel.dataset.roomTemplates = '';
    const rooms = this.#roomTemplateRooms(language);
    const roomId = fixedRoomId ?? this.#roomLayoutRoom;
    const room = rooms.find(item => item.id === roomId) ?? (!fixedRoomId && rooms[0]);
    if (heading) {
      const textContent = fixedRoomId && room ? words.roomTemplates + ' · ' + room.name : words.roomTemplates;
      const title = node('h3', { className: 'room-choice-heading', textContent, tabIndex: -1 });
      title.dataset.roomFocus = 'room-layout-heading';
      panel.append(title);
    }
    if (!room) {
      panel.append(node('p', { textContent: words.roomTemplateNeedsRoom }));
      return panel;
    }
    const names = distinctEditorLabels(rooms, nativeAreaNames(this.#hass));
    if (!fixedRoomId) {
      const roomPicker = select(rooms.map(item => [item.id, names.get(item.id)]), room.id);
      roomPicker.dataset.roomFocus = 'room-layout-room';
      roomPicker.addEventListener('change', () => {
        this.#roomLayoutRoom = roomPicker.value;
        this.#renderRoomChange('room-layout-room');
      });
      panel.append(field(words.roomTemplateRoom, roomPicker));
    }
    const states = this.#hass.states ?? {};
    const copyOptions = new Map(rooms.filter(item => item.id !== room.id && item.sections?.some(group => group.entities.length))
      .map(item => ['copy:' + item.id, item]));
    const options = [['', words.roomTemplateChoose],
      ['daily', words.roomTemplateDaily], ['comfort', words.roomTemplateComfort], ['access', words.roomTemplateAccess],
    ];
    const draft = this.#roomLayoutDrafts.get(room.id) ?? { choice: '', bindings: new Map(), replace: false };
    const layoutPicker = select([...options, ...[...copyOptions].map(([key, source]) =>
      [key, words.roomTemplateCopy + ' ' + names.get(source.id)])], draft.choice);
    if (layoutPicker.selectedIndex < 0) layoutPicker.value = '';
    layoutPicker.dataset.roomFocus = 'room-layout-choice';
    const status = node('p', { className: 'room-layout-status', tabIndex: -1 });
    status.setAttribute('role', 'status');
    status.dataset.roomFocus = 'room-layout-status';
    if (this.#roomLayoutMessage?.room === room.id) status.textContent = words[this.#roomLayoutMessage.key];
    const preview = node('div', { className: 'stack' });
    const dictionary = languages[language];
    const draw = () => {
      preview.replaceChildren();
      const choice = layoutPicker.value;
      if (!choice) return;
      const layout = buildRoomLayout(room, choice, states, copyOptions.get(choice));
      if (!layout.length) {
        preview.append(node('p', { textContent: words.roomTemplateEmpty }));
        return;
      }
      const baseline = JSON.stringify(roomSections(this.#roomOverride(room.id).sections));
      const needsReplacement = Boolean(room.sections?.length);
      const byId = new Map(room.entities.map(item => [item.entity, item.name]));
      const captions = distinctEntityLabels([...byId.keys()], id => byId.get(id));
      let expected;
      const apply = button(needsReplacement ? words.roomTemplateReplaceAction : words.roomTemplateCreate, () => {
        const current = this.#roomTemplateRooms(language).find(item => item.id === room.id);
        const override = this.#roomOverride(room.id);
        const sections = resolveRoomLayout(layout, draft.bindings, current, this.#hass.states);
        if (JSON.stringify(sections) !== JSON.stringify(expected) ||
            JSON.stringify(roomSections(override.sections)) !== baseline) {
          this.#roomLayoutDrafts.delete(room.id);
          this.#roomLayoutMessage = { room: room.id, key: 'roomTemplateChanged' };
          this.#renderRoomChange('room-layout-choice');
          return;
        }
        const isCustom = room.id.startsWith(CUSTOM_ROOM_PREFIX);
        const next = roomLayoutOverride(override, sections, isCustom,
          this.#roomMembership({ id: room.id, custom: isCustom }, override, roomSections(override.sections), language));
        if (!next) return;
        this.#roomLayoutDrafts.delete(room.id);
        this.#roomLayoutMessage = { room: room.id, key: 'roomTemplateApplied' };
        this.#setRoomOverride(room.id, next, 'room-layout-status');
      });
      const refreshActions = () => {
        expected = resolveRoomLayout(layout, draft.bindings, room, states);
        apply.disabled = !expected.length || needsReplacement && !draft.replace;
      };
      const controls = new Map();
      for (const group of layout) {
        const controlsForGroup = group.inputs.map((input, index) => {
          const candidates = roomLayoutCandidates(room, input, states);
          const selector = select([], '');
          const label = input.label || (group.title || dictionary['room_' + group.kind]) + ' ' + (index + 1);
          controls.set(input.id, { selector, candidates });
          selector.addEventListener('change', () => {
            if (selector.value) draft.bindings.set(input.id, selector.value);
            else draft.bindings.delete(input.id);
            refreshOptions();
            refreshActions();
          });
          return field(label, selector);
        });
        preview.append(node('fieldset', { className: 'room-layout-group' }, [
          node('legend', { textContent: group.title || dictionary['room_' + group.kind] }), ...controlsForGroup,
        ]));
      }
      const refreshOptions = () => {
        for (const [id, entity] of draft.bindings) {
          if (!controls.get(id)?.candidates.some(item => item.entity === entity)) draft.bindings.delete(id);
        }
        const claimed = new Set(draft.bindings.values());
        for (const [id, { selector, candidates }] of controls) {
          const selected = draft.bindings.get(id);
          const choices = candidates.filter(item => item.entity === selected || !claimed.has(item.entity));
          selector.replaceChildren(option('', choices.length ? words.roomTemplateSkip : words.roomTemplateNoDevice),
            ...choices.map(item => option(item.entity, captions.get(item.entity))));
          selector.value = choices.some(item => item.entity === selected) ? selected : '';
          selector.disabled = !choices.length;
        }
      };
      refreshOptions();
      if (needsReplacement) preview.append(checkbox(words.roomTemplateReplace, draft.replace, checked => {
        draft.replace = checked;
        refreshActions();
      }));
      refreshActions();
      preview.append(node('div', { className: 'actions' }, [apply]));
    };
    layoutPicker.addEventListener('change', () => {
      draft.choice = layoutPicker.value;
      const layout = buildRoomLayout(room, draft.choice, states, copyOptions.get(draft.choice));
      draft.bindings = initialRoomLayoutBindings(layout, room, states);
      draft.replace = false;
      this.#roomLayoutDrafts.set(room.id, draft);
      this.#roomLayoutMessage = undefined;
      status.textContent = '';
      draw();
    });
    panel.append(node('p', { textContent: words.roomTemplateHint }), field(words.roomTemplateChoice, layoutPicker), status, preview);
    draw();
    return panel;
  }

  #roomTemplatesDisclosure(words, language, roomId) {
    return disclosure(words.roomTemplates, this.#open.roomTemplates, open => {
      this.#open.roomTemplates = open;
    }, () => [this.#roomTemplatesPanel(words, language, roomId)]);
  }

  #roomSectionsPanel(room, override, words, language) {
    const sections = roomSections(override.sections);
    const autoDevices = usesAutomaticRoomDevices(override, sections, room.custom);
    const sectionOverride = items => {
      const next = { ...this.#roomOverride(room.id) };
      if (items) next.sections = items;
      else delete next.sections;
      if (autoDevices) {
        if (items || Array.isArray(next.entities)) next.device_selection = 'auto';
        else delete next.device_selection;
      } else if (items || !Array.isArray(next.entities)) {
        next.entities = this.#roomMembership(room, override, sections, language);
      }
      return next;
    };
    const saveSections = (items, focusKey) => this.#setRoomOverride(room.id, sectionOverride(items), focusKey);
    const mode = select([['auto', words.automaticSections], ['manual', words.manualSections]], sections ? 'manual' : 'auto');
    mode.dataset.roomFocus = 'room-section-mode';
    const children = [field(words.sectionMode, mode)];
    mode.addEventListener('change', () => {
      if (mode.value === 'auto') {
        if (sections) this.#manualSectionDrafts.set(room.id, sections);
        saveSections(undefined, 'room-section-mode');
      } else {
        const manual = this.#manualSectionDrafts.get(room.id) ?? [];
        this.#manualSectionDrafts.delete(room.id);
        saveSections(manual, 'room-section-mode');
      }
    });
    const body = () => disclosure(words.sections, this.#open.sections, open => { this.#open.sections = open; },
      [node('div', { className: 'stack' }, children)]);
    if (!sections) return body();

    const chosen = this.#roomMembership(room, override, sections, language);
    const dictionary = languages[language];
    const typeTitle = kind => dictionary['room_' + kind];
    const sectionName = section => section.title || typeTitle(section.kind);
    const sectionRecords = sections.map(section => ({
      id: section.id, name: sectionName(section),
      secondary: section.title ? typeTitle(section.kind) : '',
    }));
    const sectionById = new Map(sections.map(section => [section.id, section]));
    const order = sections.length && orderedList(sectionRecords,
      (items, focusKey) => saveSections(items.map(item => sectionById.get(item.id)), focusKey),
      words, words.removeSection, false, 'sections');
    if (order) children.push(order);

    const add = button(words.addSection, () => {
      let serial = 1;
      while (sectionById.has('section-' + serial)) serial++;
      const id = 'section-' + serial;
      this.#sectionEditing = { roomId: room.id, id };
      saveSections([...sections, { id, kind: 'devices', entities: [] }], 'room-section-title');
    });
    add.dataset.roomFocus = 'room-section-add';
    children.push(node('div', { className: 'actions' }, [add]));

    const active = (this.#sectionEditing?.roomId === room.id && sectionById.get(this.#sectionEditing.id)) || sections[0];
    if (!active) return body();
    const sectionPicker = select(sectionRecords.map(item => [item.id, item.name]), active.id);
    sectionPicker.dataset.roomFocus = 'room-section-edit';
    sectionPicker.addEventListener('change', () => {
      this.#sectionEditing = { roomId: room.id, id: sectionPicker.value };
      this.#renderRoomChange('room-section-edit');
    });
    const update = (section, focusKey) => saveSections(sections.map(item => item.id === active.id ? section : item), focusKey);
    const kind = select(ROOM_SECTION_TYPES.map(type => [type, typeTitle(type)]), active.kind);
    kind.dataset.roomFocus = 'room-section-kind';
    kind.addEventListener('change', () => {
      const next = { ...active, kind: kind.value };
      if (!supportsRoomSectionColumns(next.kind)) delete next.columns;
      if (next.kind !== 'devices') delete next.tile_status;
      update(next, 'room-section-kind');
    });
    const title = node('input', { value: active.title ?? '', placeholder: typeTitle(active.kind), maxLength: 80 });
    title.dataset.roomFocus = 'room-section-title';
    const sectionIndex = sections.indexOf(active);
    const previewTitle = () => {
      const text = title.value.trim();
      const record = sectionRecords[sectionIndex];
      const name = text || typeTitle(active.kind);
      const secondary = text ? typeTitle(active.kind) : '';
      if (record.name === name && record.secondary === secondary) return;
      Object.assign(record, { name, secondary });
      sectionPicker.options[sectionIndex].textContent = name;
      const row = order.children[sectionIndex];
      row.querySelector('.room-entry-name').replaceChildren(name,
        ...(secondary ? [node('small', { textContent: secondary })] : []));
      for (const action of row.querySelectorAll('button')) action.setAttribute('aria-label', action.title + ' · ' + name);
    };
    const saveTitle = () => {
      const text = title.value.trim();
      if (title.value !== text) title.value = text;
      if (text === (active.title ?? '')) return;
      if (text) active.title = text;
      else delete active.title;
      this.#editedSectionHeading = { room: room.id, section: active.id, value: text };
      this.#commitRoomOverride(room.id, sectionOverride(sections));
    };
    title.addEventListener('input', previewTitle);
    title.addEventListener('change', saveTitle);
    title.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      saveTitle();
    });
    children.push(field(words.editSection, sectionPicker), field(words.sectionType, kind), field(words.sectionTitle, title));
    if (supportsRoomSectionColumns(active.kind)) {
      const columns = select([['auto', words.sectionColumnsAuto], ['2', words.sectionColumnsTwo]], active.columns === 2 ? '2' : 'auto');
      columns.dataset.roomFocus = 'room-section-columns';
      columns.addEventListener('change', () => {
        const next = { ...active };
        if (columns.value === '2') next.columns = 2;
        else delete next.columns;
        update(next, 'room-section-columns');
      });
      children.push(field(active.kind === 'covers' ? words.coverSectionLayout : words.deviceSectionLayout, columns));
    }
    if (active.kind === 'devices') {
      const attention = checkbox(words.sectionTileStatusAttention, active.tile_status === 'attention', checked => {
        const next = { ...active };
        if (checked) next.tile_status = 'attention';
        else delete next.tile_status;
        update(next, 'room-section-tile-status');
      });
      attention.firstElementChild.dataset.roomFocus = 'room-section-tile-status';
      children.push(attention);
    }

    const entityIds = [...new Set([...chosen, ...active.entities])];
    const captions = distinctEntityLabels(entityIds, id => this.#hass.states?.[id]?.attributes?.friendly_name);
    const members = active.entities.map(id => ({ id, name: captions.get(id) }));
    children.push(members.length ? orderedList(members, (items, focusKey) =>
      update({ ...active, entities: items.map(item => item.id) }, focusKey),
      words, words.removeFromSection, false, 'section-devices') : node('p', { textContent: words.sectionEmpty }));

    const activeMembers = new Set(active.entities);
    const candidates = chosen.filter(entity => !activeMembers.has(entity));
    if (candidates.length) {
      const picker = addPicker(words.sectionDevice, candidates.map(id => [id, captions.get(id)]), words.addToSection, words.choose, entity => {
        saveSections(sections.map(section => section.id === active.id
          ? { ...section, entities: [...section.entities, entity] }
          : { ...section, entities: section.entities.filter(id => id !== entity) }), 'room-section-device');
      });
      picker.input.dataset.roomFocus = 'room-section-device';
      children.push(picker.wrapper);
    }
    return body();
  }

  #roomTargetList(room, selected, devices, { captions, setting, focus, title, hint, reset }) {
    const input = node('select', { multiple:true, size:Math.min(5, Math.max(2, devices.length)), disabled:!devices.length });
    input.dataset.roomFocus = focus;
    const current = new Set(selected);
    for (const device of devices) {
      const item = option(device.entity, captions.get(device.entity));
      item.selected = current.has(device.entity);
      input.append(item);
    }
    const save = entities => {
      const next = { ...this.#roomOverride(room.id) };
      if (entities.length) next[setting] = entities;
      else delete next[setting];
      const minimum = setting === 'lighting_count_entities' ? 2 : 1;
      this.#setRoomOverride(room.id, next, entities.length || devices.length >= minimum ? focus : 'room-edit');
    };
    input.addEventListener('change', () => save([...input.selectedOptions].map(item => item.value)));
    const resetButton = button(reset, () => save([]));
    resetButton.hidden = !selected.length;
    return node('div', { className:'stack' }, [field(title, input), node('small', { textContent:hint }), resetButton]);
  }

  #climatePresetFields(room, config, words, language) {
    const id = config.entity;
    const setting = 'climate_preset_shortcuts';
    const saved = normalizeClimatePresetShortcut(this.#roomOverride(room.id)[setting]?.[id]);
    const options = getDeviceModel(config, this.#hass.states).actions.set_preset_mode?.options ?? [];
    if (!saved && !options.length) return [];
    const save = (edits, focus) => {
      const next = { ...this.#roomOverride(room.id) };
      const shortcuts = { ...next[setting] };
      const value = normalizeClimatePresetShortcut({ ...normalizeClimatePresetShortcut(shortcuts[id]), ...edits });
      if (value) shortcuts[id] = value;
      else delete shortcuts[id];
      if (Object.keys(shortcuts).length) next[setting] = shortcuts;
      else delete next[setting];
      if (focus) this.#setRoomOverride(room.id, next, focus);
      else this.#commitRoomOverride(room.id, next);
    };
    const pick = (key, title, none) => {
      const current = saved?.[key] ?? '';
      const choices = [['', none], ...options.map(value => [value, value])];
      if (current && !options.includes(current)) choices.push([current, current + ' · ' + words.climatePresetUnavailable]);
      const control = select(choices, current);
      control.dataset.roomFocus = 'climate-preset-' + key;
      control.addEventListener('change', () => save({ [key]: control.value }, control.dataset.roomFocus));
      return field(title, control);
    };
    const fields = [pick('preset', words.climatePresetShortcut, words.climatePresetNone)];
    if (saved) {
      const label = node('input', { maxLength: 16, value: saved.label ?? '' });
      const validation = node('p', { className: 'error', hidden: true });
      validation.setAttribute('role', 'status');
      label.addEventListener('input', () => { validation.hidden = true; });
      label.addEventListener('change', () => {
        if (label.checkValidity()) save({ label: label.value });
        else {
          validation.textContent = label.validationMessage;
          validation.hidden = false;
        }
      });
      const picker = createIconKeyboard({
        document: this.ownerDocument,
        locale: language,
        label: words.climatePresetIcon,
        value: saved.icon,
        fallback: 'mdi:tune-variant',
        resetLabel: words.defaultRoomIcon,
        onChange: icon => save({ icon }, 'climate-preset-icon'),
      });
      picker.trigger.dataset.roomFocus = 'climate-preset-icon';
      fields.push(field(words.climatePresetLabel, label), validation, picker.element);
      fields.push(pick('highlight_when', words.climatePresetHighlight, words.climatePresetHighlightDefault));
      const shortcutOnly = node('input', { type: 'checkbox', checked: saved.shortcut_only === true });
      shortcutOnly.dataset.roomFocus = 'climate-preset-shortcut-only';
      shortcutOnly.addEventListener('change', () => save({ shortcut_only: shortcutOnly.checked }, shortcutOnly.dataset.roomFocus));
      fields.push(field(words.climatePresetShortcutOnly, shortcutOnly));
    }
    return fields;
  }

  #roomControlIcon(room, device, words, language, panel = false) {
    const { entity, icon, kind } = device;
    const override = this.#roomOverride(room.id);
    const setting = panel ? 'panel_entity_icons' : 'entity_icons';
    const controlLabel = panel ? words.roomPanelIcon : words.roomDeviceIcon;
    const resetLabel = panel ? words.roomPanelIconDefault : words.roomDeviceIconDefault;
    const focusKey = panel ? 'room-panel-icon' : 'room-control-icon';
    const saved = normalizeRoomIcon(override[setting]?.[entity]);
    const defaultIcon = normalizeRoomIcon(icon) ?? DEVICE_ICONS[kind || entity.split('.')[0]] ?? 'mdi:information-outline';
    const panelIcon = normalizeRoomTemperatureGraphColor(override.room_temperature_graph_colors?.[entity])
      ? 'mdi:thermometer' : normalizeRoomIcon(override.entity_icons?.[entity]);
    const picker = createIconKeyboard({
      document: this.ownerDocument,
      locale: language,
      label: controlLabel,
      value: saved,
      fallback: (panel && panelIcon) || defaultIcon,
      resetLabel,
      suggestions: [defaultIcon, ...Object.values(DEVICE_ICONS)],
      onChange: chosen => {
        const next = { ...this.#roomOverride(room.id) };
        const previous = next[setting];
        if (chosen === normalizeRoomIcon(previous?.[entity])) return;
        const updated = previous && typeof previous === 'object' && !Array.isArray(previous) ? { ...previous } : {};
        if (chosen) updated[entity] = chosen;
        else delete updated[entity];
        if (Object.keys(updated).length) next[setting] = updated;
        else delete next[setting];
        this.#setRoomOverride(room.id, next, focusKey);
      },
    });
    picker.trigger.dataset.roomFocus = focusKey;
    return picker.element;
  }

  #roomControlDisplay(room, chosen, words, language) {
    const body = node('div', { className: 'stack' });
    const paint = () => {
      if (body.childElementCount) return;
      const available = new Map(selectableRoomEntities(this.#config, this.#hass).map(item => [item.entity, item]));
      const entities = chosen.filter(id => available.has(id));
      if (!entities.length) {
        body.append(node('p', { textContent: words.noDevices }));
        return;
      }
      const profiles = Array.isArray(this.#config.profiles) ? this.#config.profiles.map(normalizeProfile).filter(Boolean) : [];
      const nameOf = id => profiles.find(profile => profile.entity === id)?.name || available.get(id)?.name || id;
      const captions = distinctEntityLabels(entities, nameOf);
      const chosenEntity = this.#roomControlEditing.get(room.id);
      const picker = select(entities.map(id => [id, captions.get(id)]),
        entities.includes(chosenEntity) ? chosenEntity : entities[0]);
      const fields = node('div', { className: 'stack' });
      const draw = () => {
        const id = picker.value;
        const override = this.#roomOverride(room.id);
        const shown = !configuredIds(override.panel_hidden_entities).includes(id);
        const showDevice = checkbox(words.roomPanelShow, shown, checked => {
          const next = { ...this.#roomOverride(room.id) };
          const hidden = new Set(configuredIds(next.panel_hidden_entities));
          if (checked) hidden.delete(id);
          else hidden.add(id);
          if (hidden.size) next.panel_hidden_entities = [...hidden];
          else delete next.panel_hidden_entities;
          this.#setRoomOverride(room.id, next, 'room-control-device-show');
        });
        showDevice.firstElementChild.dataset.roomFocus = 'room-control-device-show';
        const profile = profiles.find(item => item.entity === id);
        const device = { ...available.get(id), kind: profile?.kind };
        const homeOptions = [];
        if (id.startsWith('climate.') || id.startsWith('water_heater.') || profile?.kind === 'heater' || profile?.kind === 'boiler') {
          const showActivity = checkbox(words.roomHomeActivity, !configuredIds(override.room_activity_badge_excluded_entities).includes(id), checked => {
            const next = { ...this.#roomOverride(room.id) };
            const excluded = new Set(configuredIds(next.room_activity_badge_excluded_entities));
            if (checked) excluded.delete(id);
            else excluded.add(id);
            if (excluded.size) next.room_activity_badge_excluded_entities = [...excluded];
            else delete next.room_activity_badge_excluded_entities;
            this.#setRoomOverride(room.id, next, 'room-control-home-activity');
          });
          showActivity.firstElementChild.dataset.roomFocus = 'room-control-home-activity';
          homeOptions.push(showActivity);
        }
        const deviceIcon = this.#roomControlIcon(room, device, words, language);
        const popupName = node('input', {
          value: normalizeRoomControlName(override.device_popup_names?.[id]) || '',
          maxLength: 80,
          placeholder: nameOf(id),
        });
        popupName.dataset.roomFocus = 'room-device-popup-name';
        const savePopupName = () => {
          const title = normalizeRoomControlName(popupName.value) || '';
          popupName.value = title;
          const latest = { ...this.#roomOverride(room.id) };
          const names = { ...latest.device_popup_names };
          if (title === names[id] || (!title && !Object.hasOwn(names, id))) return;
          if (title) names[id] = title;
          else delete names[id];
          if (Object.keys(names).length) latest.device_popup_names = names;
          else delete latest.device_popup_names;
          this.#commitRoomOverride(room.id, latest);
        };
        popupName.addEventListener('change', savePopupName);
        popupName.addEventListener('keydown', event => {
          if (event.key !== 'Enter' || event.isComposing) return;
          event.preventDefault();
          savePopupName();
        });
        const popupNameField = field(words.roomDevicePopupName, popupName);
        if (!shown) {
          fields.replaceChildren(showDevice, ...homeOptions, popupNameField, deviceIcon, node('small', { textContent: words.roomPanelHint }));
          return;
        }
        const name = normalizeRoomControlName(override.entity_names?.[id]);
        const save = value => {
          const latest = this.#roomOverride(room.id);
          if (value === normalizeRoomControlName(latest.entity_names?.[id])) return;
          const names = { ...latest.entity_names };
          if (value === undefined) delete names[id];
          else names[id] = value;
          const next = { ...latest };
          if (Object.keys(names).length) next.entity_names = names;
          else delete next.entity_names;
          this.#commitRoomOverride(room.id, next);
        };
        const show = checkbox(words.roomControlShow, name !== '', checked => {
          save(checked ? undefined : '');
          this.#renderRoomChange('room-control-show');
        });
        show.firstElementChild.dataset.roomFocus = 'room-control-show';
        const input = node('input', { value: name || '', maxLength: 80, placeholder: nameOf(id), disabled: name === '' });
        input.dataset.roomFocus = 'room-control-name';
        const saveText = () => {
          const value = normalizeRoomControlName(input.value) || '';
          input.value = value;
          save(value || undefined);
        };
        input.addEventListener('change', saveText);
        input.addEventListener('keydown', event => {
          if (event.key !== 'Enter' || event.isComposing) return;
          event.preventDefault();
          saveText();
          if (this.#registryRefreshPending) this.#renderRoomChange('room-control-name', { keepTextFocus: true });
        });
        fields.replaceChildren(showDevice, ...homeOptions, show, field(words.roomControlName, input), popupNameField, deviceIcon,
          disclosure(words.roomPanelIconOptions, this.#open.roomPanelIcon, open => { this.#open.roomPanelIcon = open; },
            () => [this.#roomControlIcon(room, device, words, language, true)]));
        if (id.startsWith('sensor.') && supportsRoomTemperatureSource(id, this.#hass.states?.[id]?.attributes)) {
          const selected = normalizeRoomTemperatureGraphColor(override.room_temperature_graph_colors?.[id]);
          const saveGraph = (color, focus) => {
            const next = { ...this.#roomOverride(room.id) };
            const colors = { ...next.room_temperature_graph_colors };
            if (color) colors[id] = color;
            else delete colors[id];
            if (Object.keys(colors).length) next.room_temperature_graph_colors = colors;
            else delete next.room_temperature_graph_colors;
            this.#setRoomOverride(room.id, next, focus);
          };
          const graph = checkbox(words.roomTemperatureGraph, Boolean(selected), checked =>
            saveGraph(checked ? DEFAULT_ROOM_TEMPERATURE_GRAPH_COLOR : undefined, 'room-compact-temperature-graph'));
          graph.firstElementChild.dataset.roomFocus = 'room-compact-temperature-graph';
          fields.append(graph);
          if (selected) {
            const color = node('input', { type: 'color', value: selected });
            color.dataset.roomFocus = 'room-temperature-graph-color';
            color.addEventListener('change', () => {
              const choice = normalizeRoomTemperatureGraphColor(color.value);
              if (choice && choice !== selected) saveGraph(choice, 'room-temperature-graph-color');
            });
            fields.append(field(words.roomTemperatureGraphColor, color));
          }
        }
        if (id.startsWith('climate.') && !configuredIds(override.read_only_entities).includes(id) &&
            !['heater', 'boiler'].includes(profile?.kind)) {
          const power = checkbox(words.roomClimatePower, configuredIds(override.climate_power_entities).includes(id), checked => {
            const next = { ...this.#roomOverride(room.id) };
            const ids = new Set(configuredIds(next.climate_power_entities));
            if (checked) ids.add(id);
            else ids.delete(id);
            if (ids.size) next.climate_power_entities = [...ids];
            else delete next.climate_power_entities;
            this.#setRoomOverride(room.id, next, 'room-climate-power');
          });
          power.firstElementChild.dataset.roomFocus = 'room-climate-power';
          const compact = checkbox(words.roomCompactClimateControls,
            configuredIds(override.compact_climate_controls_entities).includes(id), checked => {
              const next = { ...this.#roomOverride(room.id) };
              const ids = new Set(configuredIds(next.compact_climate_controls_entities));
              if (checked) ids.add(id);
              else ids.delete(id);
              if (ids.size) next.compact_climate_controls_entities = [...ids];
              else delete next.compact_climate_controls_entities;
              this.#setRoomOverride(room.id, next, 'room-compact-climate-controls');
            });
          compact.firstElementChild.dataset.roomFocus = 'room-compact-climate-controls';
          fields.append(power, compact, ...this.#climatePresetFields(room, profile ?? { entity: id }, words, language));
        }
        if (supportsRoomApplianceTile(profile ?? {entity:id})) {
          const appliance = checkbox(words.roomApplianceTile, configuredIds(override.appliance_tile_entities).includes(id), checked => {
            const next = { ...this.#roomOverride(room.id) };
            const ids = new Set(configuredIds(next.appliance_tile_entities));
            if (checked) ids.add(id);
            else ids.delete(id);
            if (ids.size) next.appliance_tile_entities = [...ids];
            else delete next.appliance_tile_entities;
            this.#setRoomOverride(room.id, next, 'room-appliance-tile');
          });
          appliance.firstElementChild.dataset.roomFocus = 'room-appliance-tile';
          fields.append(appliance);
        }
        if (supportsRoomBoilerQuickPower(profile) && !configuredIds(override.read_only_entities).includes(id)) {
          const power = checkbox(words.roomBoilerQuickPower,
            configuredIds(override.boiler_quick_power_entities).includes(id), checked => {
              const next = { ...this.#roomOverride(room.id) };
              const ids = new Set(configuredIds(next.boiler_quick_power_entities));
              if (checked) ids.add(id);
              else ids.delete(id);
              if (ids.size) next.boiler_quick_power_entities = [...ids];
              else delete next.boiler_quick_power_entities;
              this.#setRoomOverride(room.id, next, 'room-boiler-quick-power');
            });
          power.firstElementChild.dataset.roomFocus = 'room-boiler-quick-power';
          fields.append(power, node('small', { textContent: words.roomBoilerQuickPowerHint }));
        }
        if (shown && supportsRoomBoilerScheduleEntry(profile) &&
            !configuredIds(override.read_only_entities).includes(id) &&
            !configuredIds(override.boiler_quick_power_entities).includes(id)) {
          const schedule = checkbox(words.roomBoilerScheduleEntry,
            configuredIds(override.boiler_schedule_entry_entities).includes(id), checked => {
              const next = { ...this.#roomOverride(room.id) };
              const ids = new Set(configuredIds(next.boiler_schedule_entry_entities));
              if (checked) ids.add(id);
              else ids.delete(id);
              if (ids.size) next.boiler_schedule_entry_entities = [...ids];
              else delete next.boiler_schedule_entry_entities;
              this.#setRoomOverride(room.id, next, 'room-boiler-schedule-entry');
            });
          schedule.firstElementChild.dataset.roomFocus = 'room-boiler-schedule-entry';
          fields.append(schedule);
        }
        if (supportsRoomCompactDevice({ entity:id }) && !configuredIds(override.read_only_entities).includes(id)) {
          const compact = checkbox(words.roomCompactDevice, configuredIds(override.compact_device_entities).includes(id), checked => {
            const next = { ...this.#roomOverride(room.id) };
            const ids = new Set(configuredIds(next.compact_device_entities));
            if (checked) ids.add(id);
            else ids.delete(id);
            if (ids.size) next.compact_device_entities = [...ids];
            else delete next.compact_device_entities;
            this.#setRoomOverride(room.id, next, 'room-compact-device');
          });
          compact.firstElementChild.dataset.roomFocus = 'room-compact-device';
          fields.append(compact);
        }
        if (id.startsWith('media_player.') && !configuredIds(override.read_only_entities).includes(id) &&
            !configuredIds(override.compact_device_entities).includes(id)) {
          const compact = checkbox(words.roomCompactMedia, configuredIds(override.media_compact_entities).includes(id), checked => {
            const next = { ...this.#roomOverride(room.id) };
            const ids = new Set(configuredIds(next.media_compact_entities));
            if (checked) ids.add(id);
            else ids.delete(id);
            if (ids.size) next.media_compact_entities = [...ids];
            else delete next.media_compact_entities;
            this.#setRoomOverride(room.id, next, 'room-compact-media');
          });
          compact.firstElementChild.dataset.roomFocus = 'room-compact-media';
          fields.append(compact);
        }
        if (id.startsWith('cover.') && !configuredIds(override.read_only_entities).includes(id)) {
          const native = checkbox(words.roomNativeCoverHeader,
            configuredIds(override.native_cover_header_entities).includes(id), checked => {
              const next = { ...this.#roomOverride(room.id) };
              const configured = new Set(configuredIds(next.native_cover_header_entities));
              if (checked) configured.add(id);
              else configured.delete(id);
              if (configured.size) next.native_cover_header_entities = [...configured];
              else delete next.native_cover_header_entities;
              this.#setRoomOverride(room.id, next, 'room-native-cover-header');
            });
          native.firstElementChild.dataset.roomFocus = 'room-native-cover-header';
          fields.append(native);
        }
        if (id.startsWith('light.') && !profile?.kind && !configuredIds(override.read_only_entities).includes(id) &&
            roomLightTilePlacement(id, roomSections(override.sections))) {
          const native = checkbox(words.roomNativeLightHold,
            configuredIds(override.native_light_hold_entities).includes(id), checked => {
              const next = { ...this.#roomOverride(room.id) };
              const configured = new Set(configuredIds(next.native_light_hold_entities));
              if (checked) configured.add(id);
              else configured.delete(id);
              if (configured.size) next.native_light_hold_entities = [...configured];
              else delete next.native_light_hold_entities;
              this.#setRoomOverride(room.id, next, 'room-native-light-hold');
            });
          native.firstElementChild.dataset.roomFocus = 'room-native-light-hold';
          fields.append(native);
        }
        const inlineLight = configuredIds(override.inline_light_entities).includes(id);
        const lightActions = id.startsWith('light.') && getDeviceModel({ entity: id }, this.#hass.states).actions;
        if (lightActions && !configuredIds(override.read_only_entities).includes(id) &&
            (inlineLight || lightActions.set_brightness || lightActions.set_color_temp_kelvin)) {
          const inline = checkbox(words.roomInlineLight, inlineLight, checked => {
            const next = { ...this.#roomOverride(room.id) };
            const inlineLights = new Set(configuredIds(next.inline_light_entities));
            if (checked) inlineLights.add(id);
            else inlineLights.delete(id);
            if (inlineLights.size) next.inline_light_entities = [...inlineLights];
            else delete next.inline_light_entities;
            this.#setRoomOverride(room.id, next, 'room-inline-light');
          });
          inline.firstElementChild.dataset.roomFocus = 'room-inline-light';
          fields.append(inline);
        }
        const compactInlineLight = configuredIds(override.compact_inline_light_entities).includes(id);
        if (inlineLight && !configuredIds(override.read_only_entities).includes(id) &&
            (compactInlineLight || lightActions?.set_brightness && lightActions.set_color_temp_kelvin &&
              (lightActions.set_light_color || lightActions.set_effect))) {
          const compact = checkbox(words.roomCompactInlineLight, compactInlineLight, checked => {
            const next = { ...this.#roomOverride(room.id) };
            const lights = new Set(configuredIds(next.compact_inline_light_entities));
            if (checked) lights.add(id);
            else lights.delete(id);
            if (lights.size) next.compact_inline_light_entities = [...lights];
            else delete next.compact_inline_light_entities;
            this.#setRoomOverride(room.id, next, 'room-compact-inline-light');
          });
          compact.firstElementChild.dataset.roomFocus = 'room-compact-inline-light';
          fields.append(compact);
        }
        const dualLight = configuredIds(override.dual_light_detail_entities).includes(id);
        if (lightActions && !configuredIds(override.read_only_entities).includes(id) &&
            (dualLight || lightActions.set_brightness && lightActions.set_color_temp_kelvin && !lightActions.set_light_color && !lightActions.set_effect)) {
          const dual = checkbox(words.roomDualLightDetail, dualLight, checked => {
            const next = { ...this.#roomOverride(room.id) };
            const lights = new Set(configuredIds(next.dual_light_detail_entities));
            if (checked) lights.add(id);
            else lights.delete(id);
            if (lights.size) next.dual_light_detail_entities = [...lights];
            else delete next.dual_light_detail_entities;
            this.#setRoomOverride(room.id, next, 'room-dual-light-detail');
          });
          dual.firstElementChild.dataset.roomFocus = 'room-dual-light-detail';
          fields.append(dual);
        }
        const compactReading = configuredIds(override.compact_light_reading_entities).includes(id);
        if (lightActions && !configuredIds(override.read_only_entities).includes(id) &&
            (compactReading || lightActions.set_brightness &&
              (lightActions.set_color_temp_kelvin || lightActions.set_light_color || lightActions.set_effect))) {
          const reported = checkbox(words.roomCompactLightReading, compactReading, checked => {
            const next = { ...this.#roomOverride(room.id) };
            const lights = new Set(configuredIds(next.compact_light_reading_entities));
            if (checked) lights.add(id);
            else lights.delete(id);
            if (lights.size) next.compact_light_reading_entities = [...lights];
            else delete next.compact_light_reading_entities;
            this.#setRoomOverride(room.id, next, 'room-compact-light-reading');
          });
          reported.firstElementChild.dataset.roomFocus = 'room-compact-light-reading';
          fields.append(reported);
        }
        const whitePresets = configuredIds(override.white_light_preset_entities).includes(id);
        if (lightActions && !configuredIds(override.read_only_entities).includes(id) &&
            (whitePresets || lightActions.set_color_temp_kelvin)) {
          const presets = checkbox(words.roomWhiteLightPresets, whitePresets, checked => {
            const next = { ...this.#roomOverride(room.id) };
            const lights = new Set(configuredIds(next.white_light_preset_entities));
            if (checked) lights.add(id);
            else lights.delete(id);
            if (lights.size) next.white_light_preset_entities = [...lights];
            else delete next.white_light_preset_entities;
            this.#setRoomOverride(room.id, next, 'room-white-light-presets');
          });
          presets.firstElementChild.dataset.roomFocus = 'room-white-light-presets';
          fields.append(presets);
        }
      };
      picker.addEventListener('change', () => {
        this.#roomControlEditing.set(room.id, picker.value);
        draw();
      });
      draw();
      body.append(field(words.roomControlDevice, picker), fields);
    };
    if (this.#open.roomControlDisplay) paint();
    return disclosure(words.roomControlDisplay, this.#open.roomControlDisplay, open => {
      this.#open.roomControlDisplay = open;
      if (open) paint();
    }, [body]);
  }

  #roomDevicePanel(room, words, language, areas) {
    const override = this.#roomOverride(room.id);
    const sections = roomSections(override.sections);
    const manual = !usesAutomaticRoomDevices(override, sections, room.custom);
    const choice = select([['auto', words.automaticDevices], ['manual', words.manualDevices]], manual ? 'manual' : 'auto');
    choice.dataset.roomFocus = 'room-device-mode';
    choice.addEventListener('change', () => {
      if ((choice.value === 'manual') === manual) return;
      const next = { ...override };
      if (choice.value === 'auto') {
        if (!Array.isArray(next.entities)) next.entities = this.#roomMembership(room, override, sections, language);
        next.device_selection = 'auto';
      } else {
        delete next.device_selection;
        if (!Array.isArray(next.entities)) {
          next.entities = this.#roomMembership(room, override, sections, language);
          const extra = configuredIds(next.additional_entities).filter(id => next.entities.includes(id));
          if (extra.length) next.keep_in_automatic_room_entities =
            [...new Set([...configuredIds(next.keep_in_automatic_room_entities), ...extra])];
        }
      }
      this.#setRoomOverride(room.id, next, 'room-device-mode');
    });
    const children = room.custom
      ? [node('h4', { className: 'room-choice-heading', textContent: words.roomDevices })]
      : [field(words.roomDevices, choice)];
    const options = [];
    const groupControls = select([['', words.roomGroupControlsAuto], ['on', words.roomGroupControlsShow],
      ['off', words.roomGroupControlsHide]], override.group_controls === true ? 'on' :
      override.group_controls === false ? 'off' : '');
    groupControls.dataset.roomFocus = 'room-group-controls';
    groupControls.addEventListener('change', () => {
      const next = { ...this.#roomOverride(room.id) };
      if (groupControls.value) next.group_controls = groupControls.value === 'on';
      else delete next.group_controls;
      this.#setRoomOverride(room.id, next, 'room-group-controls');
    });
    options.push(field(words.roomGroupControls, groupControls));
    const chosen = this.#roomMembership(room, override, sections, language);
    const states = this.#hass.states ?? {};
    const hidden = new Set(configuredIds(this.#config.hidden_entities));
    const temperatureSource = override.room_temperature_entity;
    const temperatures = chosen.filter(id => isVisibleEntity(id, states, this.#hass.entities, hidden) &&
      (supportsRoomTemperatureSource(id, states[id]?.attributes) ||
        id === temperatureSource && id.startsWith('sensor.') && ['unknown', 'unavailable'].includes(states[id]?.state)));
    if (temperatures.length || temperatureSource) {
      const input = select([['', words.roomTemperatureAuto], ...temperatures.map(id =>
        [id, states[id]?.attributes?.friendly_name ?? id])], temperatures.includes(temperatureSource) ? temperatureSource : '');
      input.dataset.roomFocus = 'room-temperature-source';
      input.addEventListener('change', () => {
        const next = { ...override };
        if (input.value) next.room_temperature_entity = input.value;
        else delete next.room_temperature_entity;
        if (!input.value.startsWith('sensor.')) delete next.room_temperature_fallback_entity;
        this.#setRoomOverride(room.id, next, input.dataset.roomFocus);
      });
      options.push(field(words.roomTemperatureSource, input));
      const climates = temperatures.filter(id => id.startsWith('climate.'));
      if (input.value.startsWith('sensor.') && climates.length) {
        const current = override.room_temperature_fallback_entity;
        const fallback = select([['', words.roomTemperatureNoFallback], ...climates.map(id =>
          [id, states[id]?.attributes?.friendly_name ?? id])], climates.includes(current) ? current : '');
        fallback.dataset.roomFocus = 'room-temperature-fallback';
        fallback.addEventListener('change', () => {
          const next = { ...override };
          if (fallback.value) next.room_temperature_fallback_entity = fallback.value;
          else delete next.room_temperature_fallback_entity;
          this.#setRoomOverride(room.id, next, fallback.dataset.roomFocus);
        });
        options.push(field(words.roomTemperatureFallback, fallback));
      }
    }
    const lights = chosen.filter(id => id.startsWith('light.'));
    const selectedCount = configuredIds(override.lighting_count_entities);
    const editCount = lights.length > 1 || selectedCount.length > 0;
    const readOnly = new Set(configuredIds(override.read_only_entities));
    const shutdown = chosen.filter(id => supportsRoomShutdown(id) && !readOnly.has(id));
    const selectedShutdown = configuredIds(override.turn_off_entities);
    const editShutdown = shutdown.length > 0 || selectedShutdown.length > 0;
    const available = manual || editCount || editShutdown
      ? new Map(selectableRoomEntities(this.#config, this.#hass).map(entry => [entry.entity, entry])) : undefined;
    const captions = distinctEntityLabels(chosen, id => states[id]?.attributes?.friendly_name || available?.get(id)?.name);
    if (chosen.length) {
      options.push(this.#roomControlDisplay(room, chosen, words, language));
      const selected = node('select', { multiple: true, size: Math.min(5, Math.max(2, chosen.length)) });
      for (const id of chosen) {
        const item = option(id, captions.get(id));
        item.selected = readOnly.has(id);
        selected.append(item);
      }
      selected.dataset.roomFocus = 'room-read-only';
      selected.addEventListener('change', () => {
        const next = { ...override };
        const entities = [...selected.selectedOptions].map(item => item.value);
        if (entities.length) next.read_only_entities = entities;
        else delete next.read_only_entities;
        this.#setRoomOverride(room.id, next, 'room-read-only');
      });
      options.push(field(words.readOnlyRoom, selected));
    }
    if (editCount) {
      options.push(this.#roomTargetList(room, selectedCount, lights.map(id => available.get(id)).filter(Boolean), {
        captions, setting:'lighting_count_entities', focus:'room-light-count', title:words.lightCount,
        hint:words.lightCountHint, reset:words.lightCountReset,
      }));
    }
    if (editShutdown) {
      options.push(this.#roomTargetList(room, selectedShutdown, shutdown.map(id => available.get(id)).filter(Boolean), {
        captions, setting:'turn_off_entities', focus:'room-turn-off', title:words.roomShutdown,
        hint:words.roomShutdownHint, reset:words.roomShutdownReset,
      }));
    }
    options.push(this.#roomPanelLinks(room, chosen, words, language));
    const membershipEditor = () => this.#roomDeviceMembership(room, {
      override, sections, chosen, manual, words, language, areas,
      available: available ?? new Map(selectableRoomEntities(this.#config, this.#hass).map(item => [item.entity, item])),
    });
    const membershipFields = manual ? membershipEditor() : [
      disclosure(words.extraRoomDevices, this.#open.extraRoomDevices, open => { this.#open.extraRoomDevices = open; }, () => [
        node('p', { textContent: words.extraRoomDeviceHint }), ...membershipEditor(),
      ]),
    ];
    return [...children, ...membershipFields, ...options];
  }

  #roomPanelLinks(room, chosen, words, language) {
    const controls = node('div', { className: 'room-panel-links', hidden: true });
    const linkedDevices = chosen.flatMap(id => {
      const kind = ROOM_PANEL_KINDS.get(id.split('.')[0]);
      return kind ? [{ id, kind }] : [];
    });
    if (!linkedDevices.length) return controls;

    const kinds = new Set(linkedDevices.map(device => device.kind));
    let signature;
    this.#refreshRoomPanelLinks = () => {
      const panels = roomPanelOptions(this.#config, this.#hass).filter(panel => kinds.has(panel.kind));
      const updated = JSON.stringify(panels);
      if (updated === signature) return;
      signature = updated;
      const active = this.shadowRoot.activeElement;
      const focusKey = active && controls.contains(active) ? active.dataset.roomFocus : undefined;
      const fields = this.#roomPanelLinkFields(room, linkedDevices, panels, words, language);
      controls.replaceChildren(...fields);
      controls.hidden = !fields.length;
      if (focusKey) [...controls.querySelectorAll('[data-room-focus]')]
        .find(input => input.dataset.roomFocus === focusKey)?.focus({ preventScroll: true });
    };
    this.#refreshRoomPanelLinks();
    return controls;
  }

  #roomPanelLinkFields(room, linkedDevices, panels, words, language) {
    const override = this.#roomOverride(room.id);
    const options = [];
    for (const { id, kind } of linkedDevices) {
      const targets = panels.filter(panel => panel.kind === kind);
      if (!targets.length) continue;
      const vacuum = kind === 'vacuum';
      const defaultName = vacuum ? words.roomVacuumDefault : words.roomMediaDefault;
      const panelOptions = [['', words.roomMediaNone], ...targets.map(({ id, label }) =>
        [id, label || (targets.length === 1 ? defaultName : id)])];
      const key = kind + '_panel_links';
      const chosenPanel = override[key]?.[id];
      const holdEntities = Array.isArray(override.vacuum_panel_hold_entities) ? override.vacuum_panel_hold_entities : [];
      const setHold = (next, hold) => {
        const selected = new Set(configuredIds(next.vacuum_panel_hold_entities));
        if (hold) selected.add(id);
        else selected.delete(id);
        if (selected.size) next.vacuum_panel_hold_entities = [...selected];
        else delete next.vacuum_panel_hold_entities;
      };
      const setDisplay = (next, display) => {
        const displays = { ...next.vacuum_panel_presentation };
        if (display) displays[id] = display;
        else delete displays[id];
        if (Object.keys(displays).length) next.vacuum_panel_presentation = displays;
        else delete next.vacuum_panel_presentation;
      };
      const setSummary = (next, summary) => {
        const summaries = { ...next.vacuum_panel_summary };
        if (summary) summaries[id] = summary;
        else delete summaries[id];
        if (Object.keys(summaries).length) next.vacuum_panel_summary = summaries;
        else delete next.vacuum_panel_summary;
      };
      const input = select(panelOptions, targets.some(target => target.id === chosenPanel) ? chosenPanel : '');
      const focusKey = 'room-panel-' + id;
      input.dataset.roomFocus = focusKey;
      input.addEventListener('change', () => {
        const next = { ...this.#roomOverride(room.id) };
        const links = { ...next[key] };
        if (input.value) links[id] = input.value;
        else delete links[id];
        if (Object.keys(links).length) next[key] = links;
        else delete next[key];
        if (vacuum && !input.value) {
          setHold(next, false);
          setDisplay(next);
          setSummary(next);
        }
        this.#setRoomOverride(room.id, next, focusKey);
      });
      const name = this.#hass.states?.[id]?.attributes?.friendly_name ?? id;
      options.push(field((vacuum ? words.roomVacuumLink : words.roomMediaLink) + ' · ' + name, input));
      if (vacuum && input.value) {
        const gesture = select([['tap', words.roomVacuumTap], ['hold', words.roomVacuumHold]],
          holdEntities.includes(id) ? 'hold' : 'tap');
        gesture.dataset.roomFocus = 'room-vacuum-gesture-' + id;
        gesture.addEventListener('change', () => {
          const next = { ...this.#roomOverride(room.id) };
          setHold(next, gesture.value === 'hold');
          this.#setRoomOverride(room.id, next, gesture.dataset.roomFocus);
        });
        options.push(field(words.roomVacuumGesture + ' · ' + name, gesture));
        const display = select([['', words.roomVacuumAll], ['cleaning-controls', words.roomVacuumCleaning], ['tile', words.roomVacuumTile]],
          roomVacuumPresentation(override.vacuum_panel_presentation?.[id]) ?? '');
        display.dataset.roomFocus = 'room-vacuum-display-' + id;
        display.addEventListener('change', () => {
          const next = { ...this.#roomOverride(room.id) };
          setDisplay(next, display.value);
          this.#setRoomOverride(room.id, next, display.dataset.roomFocus);
        });
        options.push(field(words.roomVacuumDisplay + ' · ' + name, display));
        if (display.value !== 'tile') {
          const summary = normalizeRoomVacuumSummary(override.vacuum_panel_summary?.[id]);
          const candidates = selectableRoomEntities(this.#config, this.#hass);
          const readings = Object.entries(ROOM_VACUUM_SUMMARY_DOMAINS).map(([key, domain]) => {
            const choices = candidates.filter(item => item.entity.startsWith(domain + '.'))
              .map(item => [item.entity, item.name || item.entity])
              .sort((a, b) => a[1].localeCompare(b[1], language));
            const selected = summary?.[key];
            if (selected && !choices.some(([entity]) => entity === selected)) choices.push([selected, selected + ' · ' + words.missing]);
            const source = select([['', words.roomVacuumNoReading], ...choices], selected || '');
            source.dataset.roomFocus = 'room-vacuum-reading-' + id + '-' + key;
            source.addEventListener('change', () => {
              const next = { ...this.#roomOverride(room.id) };
              setSummary(next, normalizeRoomVacuumSummary({ ...next.vacuum_panel_summary?.[id], [key]: source.value }));
              this.#setRoomOverride(room.id, next, source.dataset.roomFocus);
            });
            return field(words.roomVacuumReadings[key], source);
          });
          options.push(node('details', { open: !!summary }, [
            node('summary', { textContent: words.roomVacuumSummary + ' · ' + name }), ...readings,
          ]));
        }
      }
    }
    return options;
  }

  #roomDeviceMembership(room, { override, sections, chosen, manual, words, language, areas, available, showMembers = true }) {
    const memberIds = manual ? chosen : configuredIds(override.additional_entities);
    const areaNames = new Map(areas.map(area => [area.id, area.name]));
    const captions = distinctEntityLabels(memberIds, id =>
      available.get(id)?.name || this.#hass.states?.[id]?.attributes?.friendly_name);
    const records = memberIds.map(id => ({
      id, name: captions.get(id), secondary: available.has(id) ? '' : words.missing,
    }));
    const change = (items, focusKey) => {
      const entities = items.map(item => item.id);
      const removed = new Set(memberIds.filter(id => !entities.includes(id)));
      const withoutRemoved = items => items.map(section => ({
        ...section, entities: section.entities.filter(id => !removed.has(id)),
      }));
      const manualDraft = this.#manualSectionDrafts.get(room.id);
      if (manualDraft && removed.size) this.#manualSectionDrafts.set(room.id, withoutRemoved(manualDraft));
      if (!focusKey) {
        const removedIndex = memberIds.findIndex((id, index) => id !== entities[index]);
        const nextDevice = entities[Math.min(removedIndex, entities.length - 1)];
        focusKey = nextDevice ? 'devices:' + nextDevice + ':remove' : 'room-device-search';
      }
      const next = { ...override };
      if (!manual) {
        if (entities.length) next.additional_entities = entities;
        else delete next.additional_entities;
        this.#setRoomOverride(room.id, next, focusKey);
        return;
      }
      next.entities = entities;
      if (Array.isArray(next.entity_order)) next.entity_order = entities;
      if (!entities.includes(next.room_temperature_entity)) delete next.room_temperature_entity;
      if (!next.room_temperature_entity || !entities.includes(next.room_temperature_fallback_entity)) {
        delete next.room_temperature_fallback_entity;
      }
      for (const key of ['keep_in_automatic_room_entities', 'read_only_entities', 'lighting_count_entities', 'turn_off_entities',
        'panel_hidden_entities', 'hidden_entities', 'room_activity_badge_excluded_entities',
        'inline_light_entities', 'compact_inline_light_entities', 'dual_light_detail_entities', 'compact_light_reading_entities',
        'white_light_preset_entities',
        'native_cover_header_entities', 'native_light_hold_entities', 'shortcut_no_details', 'shortcut_power_entities',
        'vacuum_panel_hold_entities', 'climate_power_entities', 'media_compact_entities', 'appliance_tile_entities',
        'boiler_quick_power_entities', 'boiler_schedule_entry_entities', 'compact_device_entities', 'compact_climate_controls_entities']) {
        if (!Array.isArray(next[key])) continue;
        next[key] = next[key].filter(id => entities.includes(id));
        if (!next[key].length) delete next[key];
      }
      for (const key of ['climate_preset_shortcuts', 'shortcut_detail_routes', 'vacuum_panel_presentation', 'vacuum_panel_summary',
        'room_temperature_graph_colors',
        ...[...ROOM_PANEL_KINDS.values()].map(kind => kind + '_panel_links')]) {
        if (!next[key]) continue;
        next[key] = Object.fromEntries(Object.entries(next[key]).filter(([id]) => entities.includes(id)));
        if (!Object.keys(next[key]).length) delete next[key];
      }
      if (next.shortcut_detail_entities) {
        const detailEntities = Object.fromEntries(Object.entries(next.shortcut_detail_entities).filter(([source, target]) =>
          entities.includes(source) && entities.includes(target) && source !== target));
        if (Object.keys(detailEntities).length) next.shortcut_detail_entities = detailEntities;
        else delete next.shortcut_detail_entities;
      }
      if (sections && removed.size) next.sections = withoutRemoved(sections);
      this.#setRoomOverride(room.id, next, focusKey);
    };
    const membership = !showMembers ? [] : [records.length ?
      orderedList(records, change, words, words.remove, false, 'devices', manual) :
      node('p', { textContent: manual ? words.noDevices : words.noExtraRoomDevices })];

    const choiceRows = (inventory, existing) => {
      const selected = new Set([...existing, ...memberIds]);
      const devices = [...inventory].filter(device => !selected.has(device.entity)).map(device => ({
        id: device.entity, name: device.name || device.entity, area: entityArea(this.#hass, device.entity),
      }));
      return devices.sort((a, b) => Number(b.area === room.id) - Number(a.area === room.id) ||
        a.name.localeCompare(b.name, language));
    };
    const currentChoices = () => {
      const existing = manual ? chosen : this.#discoveredRoomMembers(room.id, language);
      return choiceRows(selectableRoomEntities(this.#config, this.#hass), existing);
    };

    const addition = (id, preserveAutomatic) => {
      if (!manual) return { ...override, additional_entities: [...memberIds, id] };
      const next = { ...override, entities: [...chosen, id] };
      const retained = new Set(configuredIds(override.keep_in_automatic_room_entities));
      if (preserveAutomatic) retained.add(id);
      else retained.delete(id);
      if (retained.size) next.keep_in_automatic_room_entities = [...retained];
      else delete next.keep_in_automatic_room_entities;
      return next;
    };
    const keepAutomatic = checkbox(words.keepInAutomaticRoom, false, () => updatePlacement());
    const keep = keepAutomatic.firstElementChild;
    const picker = addPicker(words.deviceToAdd, [], manual ? words.addDevice : words.addExtraRoomDevice, words.choose, id => {
      const choices = currentChoices();
      if (!choices.some(device => device.id === id)) { refresh(true, choices); return; }
      this.#setRoomOverride(room.id, addition(id, !keepAutomatic.hidden && keep.checked), 'room-device-search');
    });
    const placement = node('p', { className: 'room-add-hint', id: picker.input.getAttribute('aria-labelledby') + '-placement' });
    placement.setAttribute('role', 'status');
    if (manual) picker.action.setAttribute('aria-describedby', placement.id);
    const updatePlacement = () => {
      placement.textContent = '';
      keepAutomatic.hidden = true;
      const id = picker.input.value;
      if (!manual || !id) return;
      const elsewhere = candidate => candidate.id !== room.id && candidate.entities.includes(id);
      const before = dashboardRoomMemberships(this.#config, this.#hass, language).filter(elsewhere);
      if (!before.length) return;
      const project = preserveAutomatic => dashboardRoomMemberships({ ...this.#config,
        room_overrides: { ...this.#config.room_overrides, [room.id]: addition(id, preserveAutomatic) },
      }, this.#hass, language);
      const moved = project(false);
      if (!moved.some(candidate => candidate.id === room.id && candidate.entities.includes(id))) return;
      const movedOutOf = before.find(candidate => !moved.some(group => group.id === candidate.id && elsewhere(group)));
      const copied = movedOutOf && project(true);
      keepAutomatic.hidden = !copied || !copied.some(group => group.id === movedOutOf.id && elsewhere(group));
      const after = !keepAutomatic.hidden && keep.checked ? copied : moved;
      const others = after.filter(elsewhere);
      if (others.length) {
        const names = new Intl.ListFormat(language).format(others.map(candidate => candidate.name));
        placement.textContent = words.roomDeviceKeep.replace('{rooms}', () => names);
      } else {
        const move = words.roomDeviceMove.replace('{room}', () => before[0].name);
        placement.textContent = after.some(candidate => candidate.id === before[0].id) ? move : move + ' ' + words.roomDeviceEmpty;
      }
    };
    picker.input.addEventListener('change', () => {
      keep.checked = false;
      updatePlacement();
    });
    const filter = node('input', { type: 'search', value: this.#roomDeviceQuery });
    filter.dataset.roomFocus = 'room-device-search';
    const refresh = (keepSelection = false, devices = currentChoices()) => {
      const selected = keepSelection ? picker.input.value : '';
      const nameCounts = new Map();
      for (const device of devices) nameCounts.set(device.name, (nameCounts.get(device.name) ?? 0) + 1);
      const query = filter.value.trim().toLocaleLowerCase(language);
      const results = devices.filter(device => {
        const area = areaNames.get(device.area) ?? '';
        return (device.name + ' ' + area + ' ' + device.id).toLocaleLowerCase(language).includes(query);
      });
      picker.input.replaceChildren(option('', results.length ? words.choose : words.noMatches), ...results.map(device => {
        const name = device.name;
        const scope = device.area !== room.id && areaNames.get(device.area);
        const suffix = nameCounts.get(name) > 1 ? [scope, device.id].filter(Boolean).join(' · ') : scope;
        return option(device.id, suffix ? name + ' · ' + suffix : name);
      }));
      picker.input.disabled = !results.length;
      picker.input.value = results.some(device => device.id === selected) ? selected : '';
      picker.action.disabled = !picker.input.value;
      if (!picker.input.value) keep.checked = false;
      updatePlacement();
    };
    filter.addEventListener('input', () => { this.#roomDeviceQuery = filter.value; refresh(); });
    // A registry entry can arrive before its first state. Resolve the current inventory when using the picker.
    filter.addEventListener('focus', () => refresh(true));
    picker.input.addEventListener('focus', () => refresh(true));
    refresh(false, choiceRows(available.values(), chosen));
    const controls = manual ? node('div', {}, [picker.wrapper, keepAutomatic, placement]) : picker.wrapper;
    return [field(words.roomDeviceSearch, filter), controls, ...membership];
  }

  #customRoomForm(rooms, selection, words, { focused = false } = {}) {
    const name = node('input', { maxLength: 80, value: this.#newRoomName, dir: 'auto', enterKeyHint: 'done' });
    name.dataset.roomFocus = 'new-room-name';
    const notice = node('p', { textContent: words.finishNewRoom, tabIndex: -1 });
    notice.setAttribute('role', 'status');
    const cancel = button(words.clear, () => {
      this.#newRoomName = '';
      if (!focused) this.#open.newRoom = false;
      this.#renderRoomChange(focused ? 'new-room-name' : 'new-room-trigger');
    });
    const saveHint = node('div', { className: 'stack', hidden: true }, [
      notice, node('div', { className: 'actions' }, [cancel]),
    ]);
    saveHint.dataset.roomSaveHint = '';
    const add = button(words.newRoom, () => {
      const text = name.value.trim();
      if (!text) return;
      const used = new Set([...rooms.map(room => room.id), ...configuredIds(this.#config.area_ids),
        ...Object.keys(this.#config.room_overrides ?? {})]);
      const id = createPopupRouteId(CUSTOM_ROOM_PREFIX, used);
      const change = { room_overrides: { ...this.#config.room_overrides, [id]: { name: text, entities: [] } } };
      if (selection !== null) {
        change.room_selection = 'manual';
        change.area_ids = [...selection, id];
      }
      this.#newRoomName = '';
      this.#open.newRoom = false;
      this.#roomEditing = id;
      this.#roomDeviceQuery = '';
      if (focused) this.#roomContext = 'contents';
      const focus = focused ? 'room-contents' :
        this.#roomContext === 'manage' ? 'room-display:' + id + ':visibility' : 'room-edit';
      this.#commitRooms(change, focus);
    });
    add.disabled = !this.#newRoomName.trim();
    name.addEventListener('input', () => {
      this.#newRoomName = name.value;
      add.disabled = !name.value.trim();
      if (add.disabled) saveHint.hidden = true;
    });
    name.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        if (!add.disabled) add.click();
      }
    });
    const fields = [
      node('p', { textContent: words.newRoomHint }),
      node('div', { className: 'room-add' }, [field(words.newRoomName, name), add]),
      saveHint,
    ];
    const pane = focused ? node('section', { className: 'stack' }, fields) :
      disclosure(words.createRoom, this.#open.newRoom, open => { this.#open.newRoom = open; },
        [node('div', { className: 'stack' }, fields)]);
    pane.dataset.newRoomEditor = '';
    if (!focused) pane.firstElementChild.dataset.roomFocus = 'new-room-trigger';
    return pane;
  }

  #roomAppliancePanel(room, override, words, language) {
    const activities = normalizeRoomActivities(override.activities);
    const memory = this.#applianceRooms.get(room.id) ?? { open: false, kind: activities[0]?.kind ?? 'oven' };
    this.#applianceRooms.set(room.id, memory);
    const body = node('div', { className: 'stack' });
    const paint = () => {
      if (body.childElementCount) return;
      const titles = languages[language];
      const kind = select(Object.keys(activityKinds).map(key => [key, titles['activity_' + key]]), memory.kind);
      kind.dataset.roomFocus = 'appliance-kind';
      const form = node('div', { className: 'stack' });
      const options = selectableRoomEntities(this.#config, this.#hass);
      const save = next => {
        const updated = { ...override };
        if (next.length) updated.activities = next;
        else delete updated.activities;
        this.#setRoomOverride(room.id, updated, 'appliance-kind');
      };
      const choose = () => {
        memory.kind = kind.value;
        const current = activities.find(item => item.kind === kind.value);
        const { required, optional } = activityKinds[kind.value];
        const boilerDevices = kind.value === 'boiler'
          ? discoverRooms(this.#config, this.#hass, language).find(candidate => candidate.id === room.id)?.entities
          : undefined;
        const fields = [...required, ...(optional ?? [])].map(key => {
          const items = options.filter(item => {
            if (!activitySources[key].includes(item.entity.split('.')[0])) return false;
            if (key === 'boiler_entity') return boilerDevices?.some(device => device.entity === item.entity && device.kind === 'boiler');
            if (key !== 'started_at_entity') return true;
            const attributes = this.#hass.states?.[item.entity]?.attributes;
            return attributes?.has_date === true && attributes?.has_time === true;
          }).map(item => [item.entity, item.name && item.name !== item.entity ? item.name + ' · ' + item.entity : item.entity])
            .sort((a, b) => a[1].localeCompare(b[1], language));
          if (current?.[key] && !items.some(([id]) => id === current[key])) items.unshift([current[key], current[key]]);
          const input = select([['', words.none], ...items], current?.[key] ?? '');
          input.required = required.includes(key);
          return { key, input, label: field(words.applianceFields[key], input) };
        });
        const error = node('p', { className: 'error', textContent: words.applianceMissing, hidden: true });
        error.setAttribute('role', 'alert');
        const controls = node('div', { className: 'actions' }, [button(words.saveAppliance, () => {
          const [next] = normalizeRoomActivities([{ kind: kind.value,
            ...Object.fromEntries(fields.map(({ key, input }) => [key, input.value])) }]);
          if (!next) {
            error.hidden = false;
            fields.find(({ input }) => input.required && !input.value)?.input.focus();
            return;
          }
          save(current ? activities.map(item => item.kind === next.kind ? next : item) : [...activities, next]);
        })]);
        if (current) controls.append(button(words.removeAppliance, () => save(activities.filter(item => item.kind !== current.kind))));
        form.replaceChildren(...fields.map(item => item.label), error, controls);
      };
      kind.addEventListener('change', choose);
      choose();
      body.append(field(words.applianceKind, kind), form);
    };
    if (memory.open) paint();
    return disclosure(words.applianceBadges, memory.open, open => {
      memory.open = open;
      if (open) paint();
    }, [body]);
  }

  #roomManagementList(words, selection, { heading = false } = {}) {
    const availableRooms = dashboardRoomOptions(this.#config, this.#hass, {
      includeUnassigned: this.#config.show_unassigned !== false, presentationOrder: true,
    });
    const byId = new Map(availableRooms.map(room => [room.id, room]));
    const selectedRooms = selection === null ? availableRooms : [
      ...selection.map(id => byId.get(id) ?? { id, name: id, missing: true }),
      ...availableRooms.filter(room => room.unassigned && !selection.includes(room.id)),
    ];
    const names = distinctEditorLabels(selectedRooms, nativeAreaNames(this.#hass));
    const hidden = new Set(configuredIds(this.#config.hidden_room_ids));
    const items = selectedRooms.map(room => ({
      id: room.id, name: names.get(room.id), hidden: hidden.has(room.id), fixed: room.unassigned === true,
      secondary: hidden.has(room.id) ? words.hiddenOnDashboard :
        room.missing ? words.missing : room.custom ? words.customRoom : room.floorName,
    }));
    const changeOrder = (ordered, focusKey) => this.#commitRooms(selection === null ? {
      room_order_mode: 'custom', room_order: preferredOrder(ordered, this.#config.room_order),
    } : {
      room_selection: 'manual', area_ids: ordered.filter(room => !room.fixed).map(room => room.id),
    }, focusKey);
    const visibility = {
      showLabel: words.showRoom,
      toggle: (id, hide, focusKey) => {
        if (hide) hidden.add(id);
        else hidden.delete(id);
        this.#commitRooms({ hidden_room_ids: hidden.size ? [...hidden] : undefined }, focusKey);
      },
    };
    const panel = node('section', { className: 'stack' });
    panel.dataset.roomManagement = '';
    if (heading) {
      const title = node('h3', { className: 'room-choice-heading', textContent: words.manageRooms, tabIndex: -1 });
      title.dataset.roomFocus = 'room-management';
      panel.append(title);
    }
    if (selection === null) {
      const modes = [['home_assistant', words.orderHomeAssistant],
        ['alphabetical', words.orderAlphabetical], ['custom', words.orderCustom]];
      const configuredMode = this.#config.room_order_mode;
      const mode = select(modes, modes.some(([id]) => id === configuredMode) ? configuredMode : 'home_assistant');
      mode.dataset.roomFocus = 'room-order-mode';
      mode.addEventListener('change', () => {
        const change = { room_order_mode: mode.value };
        if (mode.value === 'custom' && !configuredIds(this.#config.room_order).length) {
          change.room_order = preferredOrder(items, []);
        }
        this.#commitRooms(change, 'room-order-mode');
      });
      panel.append(field(words.roomOrder, mode));
    }
    panel.append(items.length ? orderedList(items, changeOrder, words, words.hideRoom, false, 'room-display', true, visibility) :
      node('p', { textContent: words.noRooms }));
    return panel;
  }

  #roomContentsPanel(room, words, language, { withAdd = false, areas = [] } = {}) {
    const override = this.#roomOverride(room.id);
    const sections = roomSections(override.sections);
    const manual = !usesAutomaticRoomDevices(override, sections, room.custom);
    const discovered = this.#discoveredRoomMembers(room.id, language);
    const members = new Set(discovered);
    const grouped = new Set(sections?.flatMap(section => section.entities.filter(id => members.has(id))));
    const chosen = [...grouped, ...discovered.filter(id => !grouped.has(id))];
    const inventory = new Map(selectableRoomEntities(this.#config, this.#hass).map(item => [item.entity, item]));
    const profiles = Array.isArray(this.#config.profiles) ? this.#config.profiles.map(normalizeProfile).filter(Boolean) : [];
    const names = distinctEntityLabels(chosen, id => override.entity_names?.[id] ||
      profiles.find(profile => profile.entity === id)?.name || inventory.get(id)?.name);
    const hidden = new Set(configuredIds(override.hidden_entities));
    const panelHidden = new Set(configuredIds(override.panel_hidden_entities));
    const items = chosen.map(id => ({
      id, name: names.get(id), hidden: hidden.has(id) || panelHidden.has(id),
      secondary: hidden.has(id) ? words.hiddenInRoom : panelHidden.has(id) ? words.hiddenInRoomPanel : '',
    }));
    const changeOrder = (ordered, focusKey) => {
      const next = { ...this.#roomOverride(room.id) };
      next.entity_order = preferredOrder(ordered, next.entity_order);
      if (Array.isArray(next.sections)) {
        const rank = new Map(ordered.map(({ id }, index) => [id, index]));
        next.sections = next.sections.map(section => {
          if (!Array.isArray(section?.entities)) return section;
          // Leave group membership and the slots of missing entities in place.
          const sorted = section.entities.filter(id => rank.has(id)).sort((a, b) => rank.get(a) - rank.get(b));
          let index = 0;
          const entities = section.entities.map(id => rank.has(id) ? sorted[index++] : id);
          return entities.some((id, i) => id !== section.entities[i]) ? { ...section, entities } : section;
        });
      }
      this.#setRoomOverride(room.id, next, focusKey);
    };
    const view = this.#roomContentsViews.get(room.id) ?? { query: '', visibility: 'all' };
    this.#roomContentsViews.set(room.id, view);
    const search = node('input', { type: 'search', value: view.query });
    search.dataset.roomFocus = 'room-contents-search';
    const filter = select([['all', words.roomContentsAll], ['visible', words.roomContentsVisible],
      ['hidden', words.roomContentsHidden]], view.visibility);
    filter.dataset.roomFocus = 'room-contents-visibility';
    const visibility = {
      showLabel: words.showDevice,
      toggle: (id, hide, focusKey) => {
        const next = { ...this.#roomOverride(room.id) };
        if (hide) hidden.add(id);
        else {
          hidden.delete(id);
          if (panelHidden.delete(id)) {
            if (panelHidden.size) next.panel_hidden_entities = [...panelHidden];
            else delete next.panel_hidden_entities;
          }
        }
        if (hidden.size) next.hidden_entities = [...hidden];
        else delete next.hidden_entities;
        const leavesList = (view.visibility === 'visible' && hide) || (view.visibility === 'hidden' && !hide);
        this.#setRoomOverride(room.id, next, leavesList ? 'room-contents-visibility' : focusKey);
      },
    };
    const panel = node('section', { className: 'stack' });
    panel.dataset.roomContents = room.id;
    if (withAdd) {
      const title = node('h3', { className: 'room-choice-heading', textContent: room.name, tabIndex: -1 });
      title.dataset.roomFocus = 'room-contents';
      panel.append(title);
    }
    const results = node('div');
    const paint = () => {
      const query = view.query.trim().toLocaleLowerCase(language);
      const all = view.visibility === 'all';
      const matching = items.filter(item =>
        (all || item.hidden === (view.visibility === 'hidden')) &&
        (!query || (item.name + ' ' + item.id).toLocaleLowerCase(language).includes(query)));
      results.replaceChildren(matching.length ?
        orderedList(matching, changeOrder, words, words.hideDevice, false, 'room-contents', all && !query, visibility) :
        node('p', { textContent: items.length ? words.noMatches : words.noDevices }));
    };
    search.addEventListener('input', () => { view.query = search.value; paint(); });
    filter.addEventListener('change', () => { view.visibility = filter.value; paint(); });
    paint();
    panel.append(node('div', { className: 'grid' }, [
      field(words.roomContentsSearch, search), field(words.roomContentsVisibility, filter),
    ]), results);
    if (withAdd && !room.unassigned) panel.append(...this.#roomDeviceMembership(room, {
      override, sections, chosen: manual ? this.#roomMembership(room, override, sections, language) : chosen,
      manual, words, language, areas, available: inventory, showMembers: false,
    }));
    return panel;
  }

  #roomsPanel(words, language, { managementOnly = false } = {}) {
    const rooms = dashboardRoomOptions(this.#config, this.#hass).sort((a, b) => a.name.localeCompare(b.name, language));
    const byId = new Map(rooms.map(room => [room.id, room]));
    const areaNames = nativeAreaNames(this.#hass);
    const names = distinctEditorLabels(rooms, areaNames);
    const selection = selectedRoomIds(this.#config);
    const selected = selection ?? [];
    const customSelection = selection !== null;
    const mode = select([['auto', words.allRooms], ['custom', words.selectedRooms]], customSelection ? 'custom' : 'auto');
    mode.dataset.roomFocus = 'room-mode';
    mode.addEventListener('change', () => {
      if ((mode.value === 'custom') === customSelection) return;
      if (mode.value === 'auto') {
        this.#commitRooms({ room_selection: 'auto', area_ids: [], manual_area_ids: selected }, 'room-mode');
        return;
      }
      const remembered = this.#config.manual_area_ids;
      const areaIds = Array.isArray(remembered) ? configuredIds(remembered)
        : dashboardRoomMemberships(this.#config, this.#hass, language, { includeHiddenRooms: true })
          .map(room => room.id).filter(id => byId.has(id));
      this.#commitRooms({ room_selection: 'manual', area_ids: areaIds, manual_area_ids: undefined }, 'room-mode');
    });
    const discovery = select([['all', words.allDevices], ['controls', words.controls]],
      this.#config.discovery_mode === 'controls' ? 'controls' : 'all');
    discovery.dataset.roomFocus = 'room-discovery';
    discovery.addEventListener('change', () => this.#commitRooms({ discovery_mode: discovery.value }, 'room-discovery'));
    const unassigned = checkbox(words.unassigned, this.#config.show_unassigned !== false,
      checked => this.#commitRooms({ show_unassigned: checked }, 'room-unassigned'));
    unassigned.firstElementChild.dataset.roomFocus = 'room-unassigned';
    const children = [field(words.roomSelection, mode), this.#customRoomForm(rooms, selection, words)];
    const roomManagement = [];

    const ordered = selected.map(id => ({
      id, name: names.get(id) ?? id,
      secondary: byId.get(id)?.custom ? words.customRoom : byId.has(id) ? '' : words.missing,
    }));
    let roomOrder;
    let availablePicker;
    if (customSelection) {
      if (ordered.length && !managementOnly) roomManagement.push(disclosure(words.shownRoomOrder + ' · ' + ordered.length,
        this.#open.roomOrder, open => { this.#open.roomOrder = open; }, () => {
          roomOrder = orderedList(ordered, (items, focusKey) => this.#commitRooms({
            room_selection: 'manual', area_ids: items.map(item => item.id),
          }, focusKey ?? 'room-mode'), words, words.hideRoom, false, 'rooms');
          return [roomOrder];
        }));
      const shown = new Set(selected);
      const available = rooms.filter(room => !shown.has(room.id));
      if (available.length) {
        const picker = addPicker(words.roomToAdd, available.map(room => [room.id, names.get(room.id)]), words.addRoom, words.none, id => {
          this.#roomEditing = id;
          this.#roomDeviceQuery = '';
          const hidden = configuredIds(this.#config.hidden_room_ids);
          const next = { room_selection: 'manual', area_ids: [...selected, id] };
          if (hidden.includes(id)) next.hidden_room_ids = hidden.length > 1 ? hidden.filter(roomId => roomId !== id) : undefined;
          this.#commitRooms(next, managementOnly ? 'room-display:' + id + ':visibility' : 'room-edit');
        });
        availablePicker = picker.input;
        roomManagement.push(picker.wrapper);
      }
    }
    if (managementOnly) {
      const [roomSelection, newRoom] = children;
      const panel = this.#roomManagementList(words, selection, { heading: true });
      panel.firstElementChild.after(roomSelection, ...roomManagement);
      panel.append(newRoom, field(words.discovery, discovery), unassigned, this.#roomTemplatesDisclosure(words, language));
      return [panel];
    }
    const manage = disclosure(words.manageRooms, this.#open.roomManagement, open => {
      this.#open.roomManagement = open;
    }, () => [this.#roomManagementList(words, selection)]);
    if (customSelection) roomManagement.push(manage);
    else roomManagement.unshift(manage);
    roomManagement.push(field(words.discovery, discovery), unassigned);

    const editable = customSelection ? selected.map(id => byId.get(id)).filter(Boolean) : rooms;
    const active = editable.find(room => room.id === this.#roomEditing) ?? editable[0];
    if (active) {
      const picker = select(editable.map(room => [room.id, names.get(room.id)]), active.id);
      picker.dataset.roomFocus = 'room-edit';
      picker.addEventListener('change', () => {
        this.#roomEditing = picker.value;
        this.#roomDeviceQuery = '';
        this.#renderRoomChange('room-edit');
      });
      const override = this.#roomOverride(active.id);
      const input = node('input', { value: override.name ?? '', maxLength: 80, placeholder: active.name, required: Boolean(active.custom) });
      input.dataset.roomFocus = 'room-name';
      const defaultName = areaNames.get(active.id) ?? (active.custom ? active.name : active.id);
      const activeOption = picker.selectedOptions[0];
      const titleBreak = select([], '');
      titleBreak.dataset.roomFocus = 'room-title-break';
      const titleBreakField = field(words.roomTitleBreak, titleBreak);
      const refreshRoomLabels = () => {
        const updated = distinctEditorLabels(rooms, areaNames);
        for (const input of [picker, availablePicker]) {
          for (const item of input?.options ?? []) {
            const label = updated.get(item.value);
            if (label !== undefined && item.textContent !== label) item.textContent = label;
          }
        }
        ordered.forEach((entry, index) => {
          const label = updated.get(entry.id);
          if (label === undefined || entry.name === label) return;
          entry.name = label;
          const row = roomOrder?.children[index];
          if (!row) return;
          row.querySelector('.room-entry-name').firstChild.textContent = label;
          for (const action of row.querySelectorAll('button')) action.setAttribute('aria-label', action.title + ' · ' + label);
        });
        if (!customSelection) {
          const later = [...picker.options].find(item =>
            item !== activeOption && active.name.localeCompare(byId.get(item.value).name, language) < 0);
          picker.insertBefore(activeOption, later ?? null);
          picker.value = active.id;
        }
      };
      let previewName;
      const refreshName = name => {
        if (name === previewName) return;
        previewName = name;
        if (active.name !== name) {
          active.name = name;
          input.placeholder = name;
          refreshRoomLabels();
        }
        const breaks = name.trim().split(/\s+/u).slice(1).map((_, index) =>
          option(String(index + 1), classicRoomTitle(name, index + 1).replace('\n', ' ↵ ')));
        titleBreak.replaceChildren(option('', words.roomTitleAuto), ...breaks);
        const savedBreak = this.#roomOverride(active.id).classic_title_break;
        titleBreak.value = classicRoomTitle(name, savedBreak) ? String(savedBreak) : '';
        titleBreakField.hidden = !breaks.length;
      };
      // Update the rename-dependent controls while typing, before a blur-triggering tap can target them.
      input.addEventListener('input', () => {
        const fallback = active.custom ? this.#roomOverride(active.id).name.trim() : defaultName;
        refreshName(input.value.trim() || fallback);
      });
      refreshName(active.name);
      const saveName = () => {
        const name = input.value.trim();
        const next = { ...this.#roomOverride(active.id) };
        if (!name && active.custom) {
          input.value = next.name ?? active.name;
          return false;
        }
        if (input.value !== name) input.value = name;
        if (name === (next.name ?? '')) return false;
        if (name) next.name = name;
        else delete next.name;
        this.#commitRoomOverride(active.id, next);
        return true;
      };
      input.addEventListener('change', saveName);
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.isComposing) {
          event.preventDefault();
          if (saveName() || this.#registryRefreshPending) this.#renderRoomChange('room-name', { keepTextFocus: true });
        }
      });
      titleBreak.addEventListener('change', () => {
        const updated = { ...this.#roomOverride(active.id) };
        if (titleBreak.value) updated.classic_title_break = Number(titleBreak.value);
        else delete updated.classic_title_break;
        this.#setRoomOverride(active.id, updated, 'room-title-break');
      });
      children.push(field(words.roomToEdit, picker), field(words.roomName, input), ...roomManagement);
      const fields = [
        titleBreakField,
        this.#roomIconPicker(active, override, words, language),
        disclosure(words.roomContents, this.#open.roomContents, open => {
          this.#open.roomContents = open;
        }, () => [this.#roomContentsPanel(active, words, language)]),
        ...this.#roomDevicePanel(active, words, language, rooms),
        this.#roomTemplatesDisclosure(words, language, active.id),
        this.#roomSectionsPanel(active, override, words, language),
        this.#roomAppliancePanel(active, override, words, language),
      ];
      if (active.custom) {
        const remove = button(words.deleteRoom, () => {
          const after = { ...this.#config.room_overrides };
          delete after[active.id];
          const shortcuts = { ...this.#config.room_shortcuts };
          delete shortcuts[active.id];
          const aliases = { ...this.#config.popup_aliases };
          let aliasesChanged = false;
          for (const [alias, target] of Object.entries(aliases)) {
            if (parsePopupRoute(target)?.room !== active.id) continue;
            delete aliases[alias];
            aliasesChanged = true;
          }
          this.#roomEditing = undefined;
          this.#roomDeviceQuery = '';
          this.#commitRooms({
            room_overrides: after,
            ...(configuredIds(this.#config.hidden_room_ids).includes(active.id) && {
              hidden_room_ids: configuredIds(this.#config.hidden_room_ids).filter(id => id !== active.id),
            }),
            ...(configuredIds(this.#config.room_order).includes(active.id) && {
              room_order: configuredIds(this.#config.room_order).filter(id => id !== active.id),
            }),
            ...(customSelection && { room_selection: 'manual', area_ids: selected.filter(id => id !== active.id) }),
            ...(Array.isArray(this.#config.manual_area_ids) && this.#config.manual_area_ids.includes(active.id) && {
              manual_area_ids: this.#config.manual_area_ids.filter(id => id !== active.id),
            }),
            room_shortcuts: shortcuts,
            ...(aliasesChanged && { popup_aliases: aliases,
              popup_alias_close_routes: this.#popupCloseRoutes(this.#config.popup_alias_close_routes, aliases) }),
          }, 'room-mode');
        });
        remove.className = 'room-danger';
        fields.push(remove);
      }
      children.push(...fields);
    } else children.push(...roomManagement, node('p', { textContent: words.noRooms }));

    return [node('div', { className: 'stack' }, children)];
  }

  #entityMulti(label, key, words, options = entityOptions(this.#hass)) {
    const filter = node('input', { type: 'search', placeholder: words.searchable });
    const picker = node('select', { multiple: true, size: 4 });
    filter.setAttribute('aria-label', words.searchable + ' · ' + label);
    const refresh = () => {
      const query = filter.value.trim().toLocaleLowerCase();
      const active = new Set(this.#config[key] ?? []);
      picker.replaceChildren(...options
        .filter(item => active.has(item[0]) || !query || item[1].toLocaleLowerCase().includes(query))
        .map(([id, title]) => node('option', { value: id, textContent: title, selected: active.has(id) })));
    };
    filter.addEventListener('input', refresh);
    picker.addEventListener('change', () => this.#commit({ [key]: [...picker.selectedOptions].map(item => item.value) }));
    refresh();
    return node('div', { className: 'stack' }, [filter, field(label, picker)]);
  }

  #shortcutPanel(words, language) {
    this.#refreshShortcutRoutes = undefined;
    const rooms = discoverRooms(this.#config, this.#hass, language);
    if (!rooms.length) return [node('p', { textContent: words.noShortcutRooms })];
    const room = rooms.find(item => item.id === this.#shortcutRoom) ?? rooms[0];
    const { manual: chosen, automatic: autoMode } = roomShortcutSettings(this.#config, room.id);
    const roomLabels = distinctEditorLabels(rooms, nativeAreaNames(this.#hass));
    const roomInput = select(rooms.map(item => [item.id, roomLabels.get(item.id)]), room.id);
    roomInput.dataset.shortcutRoom = '';
    const list = node('div', { className: 'grid', hidden: true });
    const details = node('fieldset', { className: 'stack' });
    const power = node('fieldset', { className: 'stack' });
    const nameCounts = new Map();
    for (const device of room.entities) {
      const name = device.name || device.entity;
      nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
    }
    const deviceName = device => {
      const name = device.name || device.entity;
      return nameCounts.get(name) > 1 ? name + ' (' + device.entity + ')' : name;
    };
    let inputs = [];
    let fields;
    const renderDetails = () => {
      const selected = list.hidden ? undefined : inputs.map(input => input.value).filter(Boolean);
      const scope = { ...room, shortcuts: selected };
      const override = this.#roomOverride(room.id);
      const excluded = new Set(configuredIds(override.shortcut_no_details));
      const targets = normalizeShortcutDetailEntities(scope, override.shortcut_detail_entities);
      const panels = shortcutPanelOptions(this.#config);
      const routes = normalizeShortcutDetailRoutes(scope, override.shortcut_detail_routes, panels);
      const panelLabels = distinctEditorLabels(
        panels.map(({ id, label, kind }) => ({ id, name: label || languages[language][kind] || id })),
        new Map(panels.map(({ id }) => [id, id])),
      );
      const panelChoices = panels.map(({ id }) =>
        ['panel:' + id, words.shortcutPanel.replace('{name}', () => panelLabels.get(id))]);
      const controls = [];
      const powerControls = [];
      const commit = next => this.#commitRoomOverride(room.id, next);
      for (const device of roomShortcutDevices(scope)) {
        const id = device.entity;
        const name = deviceName(device);
        const suppressible = supportsShortcutWithoutDetails(device);
        if (supportsHomeShortcutPower(device)) {
          powerControls.push(checkbox(words.shortcutPowerDevice.replace('{name}', name),
            configuredIds(override.shortcut_power_entities).includes(id), enabled => {
              const next = { ...this.#roomOverride(room.id) };
              const selected = new Set(configuredIds(next.shortcut_power_entities));
              if (enabled) selected.add(id);
              else selected.delete(id);
              if (selected.size) next.shortcut_power_entities = [...selected];
              else delete next.shortcut_power_entities;
              commit(next);
            }));
        }
        const options = [['', words.shortcutBayitDetails],
          ...(supportsNativeShortcutDetails(device) ? [['native', words.shortcutNativeDetails]] : []),
          ...panelChoices,
          ...room.entities.filter(item => item.entity !== id).map(item => [item.entity, deviceName(item)]),
        ];
        const input = options.length > 1 ? select(options, routes[id] ?? targets[id] ?? '') : undefined;
        if (suppressible) {
          controls.push(checkbox(words.shortcutDetailsDevice.replace('{name}', name), !excluded.has(id), enabled => {
            const next = { ...this.#roomOverride(room.id) };
            const ignored = new Set(configuredIds(next.shortcut_no_details));
            if (enabled) ignored.delete(id);
            else ignored.add(id);
            if (ignored.size) next.shortcut_no_details = [...ignored];
            else delete next.shortcut_no_details;
            if (input) input.disabled = !enabled;
            commit(next);
          }));
        }
        if (!input) continue;
        input.disabled = suppressible && excluded.has(id);
        input.addEventListener('change', () => {
          const next = { ...this.#roomOverride(room.id) };
          const routeMap = { ...next.shortcut_detail_routes };
          const targetMap = { ...next.shortcut_detail_entities };
          delete routeMap[id];
          delete targetMap[id];
          if (input.value === 'native' || panelChoices.some(([value]) => value === input.value)) routeMap[id] = input.value;
          else if (room.entities.some(item => item.entity === input.value && item.entity !== id)) targetMap[id] = input.value;
          if (Object.keys(routeMap).length) next.shortcut_detail_routes = routeMap;
          else delete next.shortcut_detail_routes;
          if (Object.keys(targetMap).length) next.shortcut_detail_entities = targetMap;
          else delete next.shortcut_detail_entities;
          commit(next);
        });
        controls.push(field(words.shortcutDestination.replace('{name}', name), input));
      }
      power.hidden = !powerControls.length;
      power.replaceChildren(node('legend', { textContent: words.shortcutPower }), ...powerControls);
      details.hidden = !controls.length;
      details.replaceChildren(node('legend', { textContent: words.shortcutDetails }), ...controls);
    };
    this.#refreshShortcutRoutes = renderDetails;
    const refresh = () => {
      const selected = new Set(inputs.map(input => input.value).filter(Boolean));
      for (const input of inputs) {
        for (const item of input.options) {
          item.disabled = item.value !== input.value && selected.has(item.value);
        }
      }
    };
    const save = () => {
      const change = { room_shortcuts: {
        ...this.#config.room_shortcuts, [room.id]: inputs.map(input => input.value).filter(Boolean),
      } };
      const override = this.#roomOverride(room.id);
      if (override.shortcut_selection === 'auto') {
        const next = { ...override };
        delete next.shortcut_selection;
        this.#commitRoomOverride(room.id, next, change);
      } else this.#commit(change);
      renderDetails();
    };
    const showManual = () => {
      if (!fields) {
        const options = new Map(room.entities.map(item => [item.entity, item.name || item.entity]));
        for (const id of chosen ?? []) {
          if (typeof id === 'string' && !options.has(id)) options.set(id, id);
        }
        const choices = [['', words.none], ...options];
        inputs = Array.from({ length: MAX_ROOM_SHORTCUTS }, (_, index) => select(choices, chosen?.[index] ?? ''));
        inputs[0].dataset.roomFocus = 'room-first-shortcut';
        for (const input of inputs) input.addEventListener('change', () => { refresh(); save(); });
        fields = inputs.map((input, index) => field(words.shortcut + ' ' + (index + 1), input));
        refresh();
      }
      list.append(...fields);
      list.hidden = false;
    };
    if (!autoMode) showManual();
    renderDetails();
    roomInput.addEventListener('change', () => {
      this.#shortcutRoom = roomInput.value;
      this.render();
      this.shadowRoot.querySelector('[data-shortcut-room]')?.focus({ preventScroll: true });
    });
    const automatic = checkbox(words.automaticShortcuts, autoMode, enabled => {
      if (enabled) {
        list.hidden = true;
        list.replaceChildren();
        this.#commitRoomOverride(room.id, { ...this.#roomOverride(room.id), shortcut_selection: 'auto' });
        renderDetails();
      } else {
        showManual();
        save();
      }
    });
    automatic.firstElementChild.dataset.roomFocus = 'room-shortcut-mode';
    return [node('p', { textContent: words.shortcutHint }), field(words.shortcutRoom, roomInput), automatic, list, power, details];
  }

  #profilePanel(words) {
    const profiles = Array.isArray(this.#config.profiles) ? this.#config.profiles : [];
    const children = [node('p', { textContent: words.hint })];
    for (const profile of profiles) {
      if (!profile?.entity) continue;
      children.push(node('div', { className: 'record' }, [
        node('span', { textContent: profile.name || this.#hass.states?.[profile.entity]?.attributes?.friendly_name || profile.entity }),
        button(words.edit, () => { this.#profileEditing = profile; this.render(); }),
        button(words.remove, () => {
          if (this.#profileEditing?.entity === profile.entity) this.#profileEditing = undefined;
          this.#commit({ profiles: profiles.filter(item => item.entity !== profile.entity) });
          this.render();
        }),
      ]));
    }

    if (this.#profileEditing == null) {
      children.push(node('div', { className: 'actions' }, [
        button(words.add, () => { this.#profileEditing = {}; this.render(); }),
      ]));
      return { children };
    }

    const current = this.#profileEditing;
    const timed = current.timed ?? {};
    const savedTiming = normalizeProfile(current)?.timed;
    const occupied = new Set(profiles.map(profile => profile?.entity));
    occupied.delete(current.entity);
    const entity = select([['', words.choose], ...entityOptions(this.#hass, new Set(PROFILE_DOMAINS))], current.entity || '');
    for (const item of entity.options) {
      if (!occupied.has(item.value)) continue;
      item.disabled = true;
      item.textContent += ' · ' + words.profileInUse;
    }
    if (current.entity && !entity.value) {
      entity.append(option(current.entity, current.entity));
      entity.value = current.entity;
    }
    const kind = select([['heater', words.heater], ['boiler', words.boiler], ['climate', words.climate]], current.kind || 'heater');
    const title = node('input', { value: current.name ?? '', maxLength: 80 });
    const swingFallback = select([['', words.none]], '');
    const swingField = field(words.swingFallback, swingFallback);
    const swingLabels = languages[languageFor(this.#config.locale, this.#hass)];
    let swingEntity;
    let swingMode;
    swingFallback.addEventListener('change', () => { swingMode = swingFallback.value; });
    const syncSwing = id => {
      if (id !== swingEntity) {
        swingEntity = id;
        swingMode = id === current.entity ? normalizeUnreportedSwingMode(current.unreported_swing_mode) : undefined;
      }
      const options = id ? getDeviceModel({ entity: id }, this.#hass.states).actions.set_swing_mode?.options ?? [] : [];
      swingField.hidden = !options.length;
      swingFallback.replaceChildren(option('', words.none), ...options.map(value =>
        option(value, climateOptionLabel('set_swing_mode', value, options, key => swingLabels[key] ?? key))));
      swingFallback.value = options.includes(swingMode) ? swingMode : '';
    };
    const entityInput = (domain, value, filter = () => true) => {
      const choices = entityOptions(this.#hass, new Set([domain])).filter(([id]) => filter(id));
      if (value && !choices.some(([id]) => id === value)) choices.unshift([value, value]);
      return select([['', words.none], ...choices], value || '');
    };
    const level = entityInput('number', current.level_entity);
    const levelSteps = node('input', { type: 'number', min: '2', max: '12', value: String(current.level_steps ?? '') });
    const levelRead = entityInput('input_number', current.level_read_entity);
    const levelSelect = entityInput('script', current.level_select_script);
    const levelPreselect = entityInput('input_number', current.level_preselect_entity);
    const levelSelectField = field(words.levelSelect, levelSelect);
    const levelActivity = entityInput('script', current.level_activity_script);
    const levelActivityField = field(words.levelActivity, levelActivity);
    const levelActivityHint = node('small', {
      id: levelActivity.getAttribute('aria-labelledby') + '-hint', textContent: words.levelActivityHint,
    });
    levelActivityField.append(levelActivityHint);
    levelActivity.setAttribute('aria-describedby', levelActivityHint.id);
    const levelPreselectField = field(words.levelPreselect, levelPreselect);
    const levelPreselectHint = node('small', {
      id: levelPreselect.getAttribute('aria-labelledby') + '-hint', textContent: words.levelPreselectHint,
    });
    levelPreselectField.append(levelPreselectHint);
    levelPreselect.setAttribute('aria-describedby', levelPreselectHint.id);
    const fanLevels = node('div', { className: 'grid' }, [
      field(words.levelSteps, levelSteps), field(words.levelRead, levelRead),
      levelSelectField, levelActivityField, levelPreselectField,
    ]);

    const timerSource = select([['server', words.serverTimer], ['simple', words.simpleTimer]],
      savedTiming?.simple_timer_entity ? 'simple' : 'server');
    const start = entityInput('script', timed.start_script);
    const stop = entityInput('script', timed.stop_script);
    const timer = entityInput('timer', timed.timer_entity);
    const durationField = node('input', { value: timed.duration_field || 'duration', maxLength: 40 });
    const serverFields = node('div', { className: 'stack' }, [
      field(words.start, start), field(words.stop, stop), field(words.timer, timer), field(words.durationField, durationField),
    ]);
    const scheduleSave = entityInput('script', current.schedule?.save_script);
    const scheduleDelete = entityInput('script', current.schedule?.delete_script);
    const schedule = node('div', { className:'stack' }, [field(words.scheduleSave,scheduleSave), field(words.scheduleDelete,scheduleDelete)]);
    const attributesFor = id => this.#hass.states?.[id]?.attributes;
    const simple = entityInput('sensor', timed.simple_timer_entity, id => {
      const attributes = attributesFor(id);
      return typeof attributes?.switch_entity_id === 'string' && typeof attributes.timer_state === 'string';
    });
    const target = select([['', words.none]], '');
    const targetField = field(words.simpleTimerTarget, target);
    const targetWarning = node('small', { hidden:true,
      id:target.getAttribute('aria-labelledby') + '-warning' });
    targetWarning.setAttribute('role', 'status');
    target.setAttribute('aria-describedby', targetWarning.id);
    const savedTarget = savedTiming?.simple_timer_target ?? '';
    const bindingFor = (device, type, sensor) => JSON.stringify([device ?? '', type ?? '', sensor ?? '']);
    const savedBinding = bindingFor(current.entity, current.kind, savedTiming?.simple_timer_entity);
    const targetBinding = () => bindingFor(entity.value, kind.value, simple.value);
    const retainedBinding = () => targetBinding() === savedBinding;
    const reportedTarget = () => attributesFor(simple.value)?.switch_entity_id;
    let targetScope;
    let selectedTarget = '';
    const cutoff = entityInput('automation', current.home_heater_cutoff_automation);
    const cutoffField = field(words.homeHeaterCutoff, cutoff);
    let cutoffBinding = JSON.stringify([savedBinding, savedTarget]);
    const cutoffHint = node('small', {
      id: cutoff.getAttribute('aria-labelledby') + '-hint', textContent: words.homeHeaterCutoffHint,
    });
    cutoffField.append(cutoffHint);
    cutoff.setAttribute('aria-describedby', cutoffHint.id);
    const popupPower = node('input', { type: 'checkbox', checked: current.heater_popup_quick_power === true });
    const popupPowerField = node('label', { className: 'check' }, [popupPower, words.heaterPopupQuickPower]);
    const resetUsageInput = node('input', { type: 'checkbox', checked: timed.allow_daily_usage_reset === true });
    const resetUsage = node('label', { className: 'check' }, [resetUsageInput, words.allowDailyUsageReset]);
    const runningStopInput = node('input', { type: 'checkbox', checked: timed.running_slider_stop === true });
    const runningStop = node('label', { className: 'check' }, [runningStopInput, words.runningSliderStop]);
    const simpleFields = node('div', { className: 'stack' },
      [field(words.simpleTimerDevice, simple), targetField, targetWarning, cutoffField, popupPowerField, runningStop, resetUsage]);
    const boilerDetailsInput = node('input', { type: 'checkbox', checked: current.boiler_timer_with_details === true });
    const boilerDetails = node('label', { className: 'check' }, [boilerDetailsInput, words.boilerTimerWithDetails]);
    const availableViewHelper = id => /^input_boolean\.[a-z0-9_]+$/.test(id) &&
      ['on','off'].includes(this.#hass.states?.[id]?.state) &&
      !(Array.isArray(this.#config.profiles) && this.#config.profiles.some(profile => profile?.timed?.simple_timer_target === id)) &&
      isVisibleEntity(id, this.#hass.states ?? {}, this.#hass.entities,
        new Set(Array.isArray(this.#config.hidden_entities) ? this.#config.hidden_entities : []));
    const viewHelper = entityInput('input_boolean', current.boiler_detail_preference_entity, availableViewHelper);
    const viewHelperField = field(words.boilerDetailPreference, viewHelper);
    const viewHelperHint = node('small', {
      id: viewHelper.getAttribute('aria-labelledby') + '-hint', textContent: words.boilerDetailPreferenceHint,
    });
    viewHelperField.append(viewHelperHint);
    viewHelper.setAttribute('aria-describedby', viewHelperHint.id);
    const usage = entityInput('sensor', timed.daily_usage_entity);
    const presets = node('input', {
      value: Array.isArray(timed.presets) ? timed.presets.join(', ') : '',
      placeholder: '15, 30, 45', maxLength: 50,
    });
    const minutes = value => node('input', { type: 'number', min: '1', max: '360', value: String(value) });
    const min = minutes(timed.min_minutes ?? 15);
    const max = minutes(timed.max_minutes ?? 60);
    const step = minutes(timed.step_minutes ?? 15);
    const idleZeroInput = node('input', { type: 'checkbox', checked: timed.idle_zero_duration === true });
    const idleZero = node('label', { className: 'check' }, [idleZeroInput, words.idleZeroDuration]);
    const syncIdleZero = () => {
      const minimum = min.valueAsNumber;
      const maximum = max.valueAsNumber;
      const span = Math.max(0, maximum - minimum) || 1;
      idleZero.hidden = timerSource.value !== 'simple' || !simple.value ||
        !Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum) || minimum < 1 ||
        Math.min(span, step.valueAsNumber) !== minimum;
    };
    for (const control of [min, max, step]) control.addEventListener('input', syncIdleZero);
    const error = node('p', { className: 'error', hidden: true, textContent: words.invalid });
    error.setAttribute('role', 'alert');

    const sync = () => {
      save.disabled = !entity.value || entity.selectedOptions[0]?.disabled === true;
      const domain = entity.value.split('.')[0];
      kind.querySelector('[value="climate"]').disabled = domain !== 'climate';
      if (domain !== 'climate' && kind.value === 'climate') kind.value = 'heater';
      syncSwing(kind.value === 'climate' ? entity.value : '');
      const fanHeater = domain === 'fan' && kind.value === 'heater';
      fanLevels.hidden = !fanHeater || Boolean(level.value);
      const usingSimple = timerSource.value === 'simple';
      levelSelectField.hidden = !usingSimple;
      levelActivityField.hidden = !usingSimple;
      serverFields.hidden = usingSimple;
      simpleFields.hidden = !usingSimple;
      resetUsage.hidden = !simple.value || Boolean(usage.value && usage.value !== simple.value);
      runningStop.hidden = !usingSimple || !simple.value || (kind.value !== 'heater' && kind.value !== 'climate');
      syncIdleZero();
      schedule.hidden = kind.value !== 'boiler' || !usingSimple;
      boilerDetails.hidden = kind.value !== 'boiler' || !(usingSimple ? simple.value : timer.value);
      viewHelperField.hidden = boilerDetails.hidden || !usingSimple || !boilerDetailsInput.checked;
      const prefix = kind.value === 'climate' && domain === 'climate' ? 'input_boolean.' : fanHeater ? 'switch.' : '';
      const reported = reportedTarget();
      const reportedProxy = prefix && typeof reported === 'string' && reported.startsWith(prefix) && reported !== entity.value
        ? reported : '';
      const originalProxy = retainedBinding() ? savedTarget : '';
      const scope = targetBinding();
      if (scope !== targetScope) {
        targetScope = scope;
        selectedTarget = retainedBinding() ? originalProxy : reportedProxy;
      }
      const proxies = [...new Set([originalProxy, reportedProxy, selectedTarget].filter(Boolean))];
      const names = distinctEntityLabels(proxies, id => attributesFor(id)?.friendly_name);
      target.replaceChildren(option('', words.none), ...proxies.map(id => option(id, names.get(id))));
      target.value = selectedTarget;
      targetField.hidden = !usingSimple || !proxies.length;
      targetWarning.hidden = !usingSimple || !reported || reported === (selectedTarget || entity.value);
      targetWarning.textContent = targetWarning.hidden ? ''
        : words.timerTargetMismatch.replace('{device}', () => names.get(reported) ?? reported);
      const compatible = Boolean(selectedTarget);
      levelPreselectField.hidden = !usingSimple || !compatible;
      cutoffField.hidden = !usingSimple || !fanHeater || !compatible;
      const binding = JSON.stringify([scope, selectedTarget]);
      if (cutoffBinding !== binding) {
        cutoff.value = '';
        popupPower.checked = false;
        levelPreselect.value = '';
      }
      cutoffBinding = binding;
      popupPowerField.hidden = cutoffField.hidden || !cutoff.value;
    };
    entity.addEventListener('change', () => {
      error.hidden = true;
      if (entity.value.split('.')[0] === 'climate' && entity.value !== current.entity) kind.value = 'climate';
      sync();
    });
    for (const control of [kind, level, timerSource, simple, timer, usage, boilerDetailsInput]) control.addEventListener('change', sync);
    target.addEventListener('change', () => {
      selectedTarget = target.value;
      sync();
    });
    cutoff.addEventListener('change', () => {
      popupPower.checked = false;
      sync();
    });

    const saveProfile = () => {
      const latest = Array.isArray(this.#config.profiles) ? this.#config.profiles : [];
      if (entity.value !== current.entity && latest.some(profile => profile?.entity === entity.value)) {
        error.textContent = words.profileConflict;
        error.hidden = false;
        entity.focus();
        return;
      }
      const usingSimple = timerSource.value === 'simple';
      const linked = reportedTarget();
      const retainedTarget = retainedBinding() && target.value === savedTarget;
      // A mismatched existing binding stays inactive at runtime. A rebind requires a fresh exact match.
      if (usingSimple && (!simple.value || (!retainedTarget && linked !== (target.value || entity.value)))) {
        sync();
        error.textContent = words.timerLinkError;
        error.hidden = false;
        simple.focus();
        return;
      }
      const viewPreference = viewHelperField.hidden ? undefined : viewHelper.value;
      if (viewPreference && viewPreference !== current.boiler_detail_preference_entity && !availableViewHelper(viewPreference)) {
        error.textContent = words.boilerDetailPreferenceError;
        error.hidden = false;
        viewHelper.focus();
        return;
      }
      const presetValues = presets.value.trim() ? presets.value.trim().split(/[,;\s]+/).map(Number)
        : Array.isArray(timed.presets) ? [] : undefined;
      const levelSelectId = !fanLevels.hidden && usingSimple ? levelSelect.value : '';
      const levelActivityId = !fanLevels.hidden && usingSimple ? levelActivity.value : '';
      const nextLevelId = !fanLevels.hidden && !levelPreselectField.hidden ? levelPreselect.value : '';
      const profile = normalizeProfile({
        entity: entity.value, kind: kind.value, name: title.value, level_entity: level.value,
        level_steps: levelSteps.valueAsNumber, level_read_entity: levelRead.value, level_select_script: levelSelectId,
        level_activity_script: levelActivityId, level_preselect_entity: nextLevelId, unreported_swing_mode: swingMode,
        home_heater_cutoff_automation: cutoffField.hidden ? undefined : cutoff.value,
        heater_popup_quick_power: !popupPowerField.hidden && popupPower.checked,
        boiler_timer_with_details: !boilerDetails.hidden && boilerDetailsInput.checked,
        boiler_detail_preference_entity: viewPreference,
        schedule: {save_script:scheduleSave.value,delete_script:scheduleDelete.value},
        timed: {
          ...(usingSimple
            ? { simple_timer_entity: simple.value, simple_timer_target: target.value }
            : { start_script: start.value, stop_script: stop.value, timer_entity: timer.value }),
          daily_usage_entity: usage.value, presets: presetValues,
          allow_daily_usage_reset: usingSimple && !resetUsage.hidden && resetUsageInput.checked,
          idle_zero_duration: !idleZero.hidden && idleZeroInput.checked,
          running_slider_stop: !runningStop.hidden && runningStopInput.checked,
          duration_field: durationField.value, min_minutes: min.valueAsNumber,
          max_minutes: max.valueAsNumber, step_minutes: step.valueAsNumber,
        },
      });
      if (!profile) {
        error.textContent = words.invalid;
        error.hidden = false;
        entity.focus();
        return;
      }
      if ((levelSelectId && profile.level_select_script !== levelSelectId) ||
          (levelActivityId && profile.level_activity_script !== levelActivityId)) {
        error.textContent = words.levelSelectError;
        error.hidden = false;
        levelRead.focus();
        return;
      }
      if (nextLevelId && profile.level_preselect_entity !== nextLevelId) {
        error.textContent = words.levelPreselectError;
        error.hidden = false;
        focusSetting(levelSteps);
        return;
      }
      if (presetValues?.length && profile.timed?.presets?.length !== new Set(presetValues).size) {
        error.textContent = words.presetError;
        error.hidden = false;
        focusSetting(presets);
        return;
      }
      const index = current.entity ? latest.findIndex(item => item?.entity === current.entity) : -1;
      const updated = [...latest];
      if (index === -1) updated.push(profile);
      else updated[index] = profile;
      this.#profileEditing = undefined;
      this.#commit({ profiles: updated });
      this.render();
    };
    const save = button(words.save, saveProfile);
    sync();

    const notice = node('p', { hidden:true, textContent:words.finishProfile,
      id:'bayit9-profile-draft-' + ++nextLabel });
    notice.setAttribute('role', 'status');
    const form = node('div', { className:'stack' }, [
      field(words.entity, entity), field(words.kind, kind), field(words.displayName, title), swingField,
      field(words.level, level), fanLevels,
      field(words.timerSource, timerSource), serverFields, simpleFields, boilerDetails, viewHelperField, schedule,
      field(words.dailyUsage, usage), field(words.presets, presets),
      node('div', { className: 'grid' }, [field(words.min, min), field(words.max, max), field(words.step, step)]),
      idleZero, error, notice,
      node('div', { className: 'actions' }, [
        save,
        button(words.clear, () => { this.#profileEditing = undefined; this.render(); }),
      ]),
    ]);
    const controls = [...form.querySelectorAll('input,select')];
    const snapshot = () => JSON.stringify(controls.map(control => control.type === 'checkbox'
      ? control.checked : [control.value, Boolean(control.validity.badInput)]));
    const initial = snapshot();
    const hasChanges = () => snapshot() !== initial;
    const updateNotice = () => {
      notice.hidden = !hasChanges();
      for (const control of [save, entity]) {
        if (notice.hidden) control.removeAttribute('aria-describedby');
        else control.setAttribute('aria-describedby', notice.id);
      }
    };
    form.addEventListener('input', updateNotice);
    form.addEventListener('change', updateNotice);
    const focusDraft = () => {
      updateNotice();
      const action = save.disabled ? entity : save;
      action.focus();
      action.scrollIntoView({ block:'nearest', inline:'nearest' });
    };
    return { children:[...children, form], hasChanges, focusDraft };
  }

  #profilePane(words) {
    const editing = this.#profileEditing;
    const profiles = this.#config.profiles;
    const previous = this.#profileDraftBody;
    if (editing && previous?.editing === editing && previous.words === words && previous.profiles === profiles) {
      return [previous.body];
    }
    const { children, hasChanges, focusDraft } = this.#profilePanel(words);
    const body = node('div', { className: 'stack' }, children);
    this.#profileDraftBody = editing ? { editing, profiles, words, body, hasChanges, focusDraft } : undefined;
    return [body];
  }

  #lightEffectPanel(rooms, words) {
    const lights = new Map();
    for (const { entities } of rooms) {
      for (const device of entities) {
        if (device.entity.startsWith('light.') && device.role !== 'status') lights.set(device.entity, device);
      }
    }
    const panel = node('div', { className: 'stack' });
    const configured = () => this.#config.light_effect_groups ?? {};
    const hidden = id => Array.isArray(this.#config.hidden_entities) && this.#config.hidden_entities.includes(id);
    const optionsFor = id => lights.has(id) && !hidden(id) ? nativeLightEffects(lights.get(id), this.#hass.states) : [];
    const groupsFor = id => normalizeLightEffectGroups(Object.hasOwn(configured(), id) ? configured()[id] : []);
    const configuredRefresh = () => this.#config.light_status_refresh_buttons ?? {};
    const configuredModes = () => this.#config.light_mode_sources ?? {};
    const configuredCategories = () => this.#config.light_effect_category_sources ?? {};
    const helperOptions = id => isVisibleEntity(id, this.#hass.states ?? {}, this.#hass.entities,
      new Set(Array.isArray(this.#config.hidden_entities) ? this.#config.hidden_entities : []))
      ? lightEffectCategoryOptions(this.#hass.states[id]) : [];
    const selectedLight = () => this.#lightEffectEntity;
    let signature;

    const setGroups = groups => {
      const next = { ...configured() };
      const normalized = normalizeLightEffectGroups(groups);
      if (normalized.length) next[selectedLight()] = normalized;
      else delete next[selectedLight()];
      const sources = { ...configuredCategories() };
      if (!normalized.length && Object.hasOwn(sources, selectedLight())) {
        delete sources[selectedLight()];
        this.#commit({ light_effect_groups: next, light_effect_category_sources: sources });
      } else this.#commit({ light_effect_groups: next });
    };
    const focus = key => {
      if (!key) return;
      const controls = [...panel.querySelectorAll('[data-effect-focus], [data-room-focus]')];
      const control = controls.find(item =>
        !item.disabled && (item.dataset.effectFocus === key || item.dataset.roomFocus === key));
      focusSetting(control);
    };
    const mark = (control, key) => {
      control.dataset.effectFocus = key;
      return control;
    };

    const refresh = (force = false, focusKey) => {
      const companions = entityOptions(this.#hass, new Set(['button', 'select'])).filter(([id]) => !hidden(id));
      const eligible = [...lights.values()].flatMap(device => {
        if (hidden(device.entity)) return [];
        const options = optionsFor(device.entity);
        const hasGroups = groupsFor(device.entity).length > 0;
        const refreshButtons = companions.filter(([id]) => isPairedLightStatusRefresh(device.entity, id, this.#hass.entities));
        const modeSources = companions.filter(([id]) => isPairedLightCompanion(device.entity, id, 'select', this.#hass.entities));
        return options.length || hasGroups || refreshButtons.length || configuredRefresh()[device.entity] || configuredModes()[device.entity]
          ? [{ device, options, refreshButtons, modeSources }] : [];
      });
      const entity = selectedLight();
      const source = eligible.find(item => item.device.entity === entity);
      const groups = source ? groupsFor(entity) : [];
      const categoryTitles = lightEffectCategoryTitles(groups);
      const matchesCategory = id => helperOptions(id).some(option => categoryTitles.has(option));
      const categoryHelpers = categoryTitles.size
        ? entityOptions(this.#hass, new Set(['input_select'])).filter(([id]) => matchesCategory(id)) : [];
      const categorySource = normalizeLightEffectCategorySource(configuredCategories()[entity], groups);
      const modeSource = normalizeLightModeSource(configuredModes()[entity]);
      const validFixedScript = (id, mode = modeSource) => !hidden(id) && !hidden(mode?.entity) &&
        availableLightFixedColorScript(this.#hass, { entity, light_mode_source:{ ...mode, fixed_color_script:id } },
          this.#scriptRegistry.get(id));
      const excluded = new Set(Array.isArray(this.#config.hidden_entities) ? this.#config.hidden_entities : []);
      const scriptOptions = source && modeSource?.apply_effects
        ? entityOptions(this.#hass, new Set(['script'])).filter(([id]) =>
          isVisibleEntity(id, this.#hass.states, this.#hass.entities, excluded)) : [];
      this.#scriptRegistry.update(this.#hass, scriptOptions.map(([id]) => id));
      const fixedScripts = scriptOptions.filter(([id]) => validFixedScript(id));
      const nextSignature = JSON.stringify([eligible.map(({ device, options }) => [device.entity, !!options.length]),
        source?.options, source?.refreshButtons, source?.modeSources,
        this.#hass.states?.[configuredModes()[entity]?.entity]?.attributes?.options,
        categoryHelpers, categorySource && helperOptions(categorySource.entity), fixedScripts]);
      if (!force && (signature === nextSignature || panel.contains(this.shadowRoot.activeElement) &&
          this.shadowRoot.activeElement?.matches('input[type=text]'))) return;
      signature = nextSignature;
      if (!eligible.length) {
        panel.replaceChildren(node('p', { textContent: words.noEffectLights }));
        return;
      }
      const devicePicker = mark(select([['', words.choose], ...eligible.map(({ device, options }) => [
        device.entity, (device.name || device.entity) + (options.length ? '' : ' · ' + words.unavailableEffect),
      ])], source ? entity : ''), 'light');
      devicePicker.addEventListener('change', () => {
        this.#lightEffectEntity = devicePicker.value;
        this.#lightEffectGroup = 0;
        refresh(true, 'light');
      });
      const fields = [field(words.effectLight, devicePicker)];
      if (!source) {
        panel.replaceChildren(...fields);
        focus(focusKey);
        return;
      }

      const selectedRefresh = configuredRefresh()[entity];
      if (source.refreshButtons.length || selectedRefresh) {
        const choices = [['', words.none], ...source.refreshButtons];
        if (selectedRefresh && !source.refreshButtons.some(([id]) => id === selectedRefresh)) {
          choices.push([selectedRefresh, selectedRefresh + ' · ' + words.unavailableEffect]);
        }
        const picker = mark(select(choices, selectedRefresh || ''), 'status-refresh');
        picker.addEventListener('change', () => {
          const next = { ...configuredRefresh() };
          if (!picker.value) delete next[entity];
          else if (isPairedLightStatusRefresh(entity, picker.value, this.#hass.entities) && !hidden(picker.value)) {
            next[entity] = picker.value;
          } else {
            refresh(true, 'status-refresh');
            return;
          }
          this.#commit({ light_status_refresh_buttons: next });
        });
        fields.push(field(words.lightStatusRefresh, picker));
      }

      if (modeSource || (groups.length && source.modeSources.length)) {
        const sources = [['', words.none], ...source.modeSources];
        if (modeSource && !source.modeSources.some(([id]) => id === modeSource.entity)) {
          sources.push([modeSource.entity, modeSource.entity + ' · ' + words.unavailableEffect]);
        }
        const sourcePicker = mark(select(sources, modeSource?.entity ?? ''), 'mode-source');
        const fixedPicker = mark(select([], ''), 'fixed-color-option');
        const fixedField = field(words.lightFixedColorOption, fixedPicker);
        const applyThrough = mark(node('input', { type:'checkbox' }), 'apply-through-selector');
        const applyField = node('label', { className:'check' }, [applyThrough, words.lightApplyThroughSelector]);
        const scriptId = modeSource?.fixed_color_script;
        const scriptChoices = [['', words.none], ...fixedScripts];
        if (scriptId && !fixedScripts.some(([id]) => id === scriptId)) {
          scriptChoices.push([scriptId, scriptId + ' · ' + words.unavailableEffect]);
        }
        const scriptPicker = mark(select(scriptChoices, scriptId ?? ''), 'fixed-color-script');
        const scriptField = node('div', { className:'stack' },
          [field(words.lightFixedColorScript, scriptPicker), node('p', { textContent: words.lightFixedColorScriptHint })]);
        const available = () => {
          const id = sourcePicker.value;
          const options = this.#hass.states?.[id]?.attributes?.options;
          return Array.isArray(options) && !hidden(id) && isPairedLightCompanion(entity, id, 'select', this.#hass.entities)
            ? [...new Set(options.filter(value => normalizeLightModeSource({ entity:id, fixed_color_option:value })))] : [];
        };
        const showFixedOptions = () => {
          const options = available();
          const current = configuredModes()[entity];
          const saved = current?.entity === sourcePicker.value ? current.fixed_color_option : '';
          fixedPicker.replaceChildren(option('', words.choose), ...options.map(value => option(value, value)));
          if (saved && !options.includes(saved)) fixedPicker.append(option(saved, saved + ' · ' + words.unavailableEffect));
          fixedPicker.value = saved;
          fixedField.hidden = !sourcePicker.value;
          fixedPicker.disabled = !options.length;
          applyField.hidden = !saved;
          applyThrough.checked = !!saved && current.apply_effects === true;
          applyThrough.disabled = !applyThrough.checked && !options.includes(saved);
          scriptField.hidden = !applyThrough.checked;
        };
        sourcePicker.addEventListener('change', () => {
          showFixedOptions();
          if (sourcePicker.value) return;
          const next = { ...configuredModes() };
          delete next[entity];
          this.#commit({ light_mode_sources: next });
        });
        fixedPicker.addEventListener('change', () => {
          if (!available().includes(fixedPicker.value)) return;
          const current = configuredModes()[entity];
          const selected = { entity:sourcePicker.value, fixed_color_option:fixedPicker.value,
            ...(current?.entity === sourcePicker.value && current.apply_effects === true && { apply_effects:true }) };
          this.#commit({ light_mode_sources: { ...configuredModes(), [entity]:selected } });
          refresh(true, 'fixed-color-option');
        });
        applyThrough.addEventListener('change', () => {
          const current = normalizeLightModeSource(configuredModes()[entity]);
          if (!current || current.entity !== sourcePicker.value ||
              applyThrough.checked && !available().includes(current.fixed_color_option)) {
            showFixedOptions();
            return;
          }
          const selected = normalizeLightModeSource({ ...current, apply_effects:applyThrough.checked });
          this.#commit({ light_mode_sources: { ...configuredModes(), [entity]:selected } });
          refresh(true, 'apply-through-selector');
        });
        scriptPicker.addEventListener('change', () => {
          const current = normalizeLightModeSource(configuredModes()[entity]);
          if (!current?.apply_effects || (scriptPicker.value && !validFixedScript(scriptPicker.value, current))) {
            refresh(true, 'fixed-color-script');
            return;
          }
          const selected = normalizeLightModeSource({ ...current, fixed_color_script:scriptPicker.value });
          this.#commit({ light_mode_sources: { ...configuredModes(), [entity]:selected } });
        });
        showFixedOptions();
        fields.push(field(words.lightModeSource, sourcePicker), fixedField, applyField, scriptField);
      }

      if (categoryHelpers.length || categorySource) {
        const validHelper = id => {
          const titles = lightEffectCategoryTitles(groupsFor(entity));
          return /^input_select\.[a-z0-9_]+$/.test(id) && helperOptions(id).some(option => titles.has(option));
        };
        const choices = [['', words.none], ...categoryHelpers];
        if (categorySource && !validHelper(categorySource.entity)) {
          choices.push([categorySource.entity, categorySource.entity + ' · ' + words.unavailableEffect]);
        }
        const picker = mark(select(choices, categorySource?.entity ?? ''), 'category-source');
        const save = (value, focusKey) => {
          const next = { ...configuredCategories() };
          if (value) next[entity] = value;
          else delete next[entity];
          this.#commit({ light_effect_category_sources: next });
          refresh(true, focusKey);
        };
        picker.addEventListener('change', () => {
          if (!picker.value) save(undefined, 'category-source');
          else if (validHelper(picker.value)) save({ entity:picker.value }, 'category-source');
          else refresh(true, 'category-source');
        });
        fields.push(field(words.lightCategorySource, picker));
        if (categorySource) {
          fields.push(node('p', { textContent:words.lightCategoryMatching }));
          const availableAll = () => validHelper(categorySource.entity)
            ? helperOptions(categorySource.entity).filter(value => !groupsFor(entity).some(group => value === group.title)) : [];
          const choices = [['', words.none], ...availableAll().map(value => [value, value])];
          if (categorySource.all_option && !availableAll().includes(categorySource.all_option)) {
            choices.push([categorySource.all_option, categorySource.all_option + ' · ' + words.unavailableEffect]);
          }
          if (choices.length > 1) {
            const picker = mark(select(choices, categorySource.all_option ?? ''), 'category-all');
            picker.addEventListener('change', () => {
              if (!picker.value || availableAll().includes(picker.value)) {
                save({ entity:categorySource.entity, ...(picker.value && { all_option:picker.value }) }, 'category-all');
              } else refresh(true, 'category-all');
            });
            fields.push(field(words.lightCategoryAll, picker));
          }
        }
      }

      if (groups.length) {
        const sceneGrids = () => new Set(configuredIds(this.#config.light_effect_scene_grid));
        const directScenes = () => new Set(normalizeLightEffectLights(this.#config.light_effect_scene_on_select));
        const sceneLayout = sceneGrids().has(entity) ? directScenes().has(entity) ? 'direct-grid' : 'grid' : '';
        const layout = mark(select([['', words.effectPaged], ['grid', words.effectSceneGrid],
          ['direct-grid', words.effectSceneOnSelect]], sceneLayout), 'layout');
        layout.addEventListener('change', () => {
          const current = sceneGrids();
          const direct = directScenes();
          if (layout.value) current.add(entity);
          else current.delete(entity);
          if (layout.value === 'direct-grid') direct.add(entity);
          else direct.delete(entity);
          this.#commit({ light_effect_scene_grid: [...current], light_effect_scene_on_select: [...direct] });
        });
        fields.push(field(words.effectLayout, layout));
        const enabled = new Set(normalizeLightEffectLights(this.#config.light_effect_favorites));
        const favorites = node('input', { type:'checkbox', checked:enabled.has(entity) });
        favorites.addEventListener('change', () => {
          if (favorites.checked) enabled.add(entity);
          else enabled.delete(entity);
          this.#commit({ light_effect_favorites: [...enabled] });
        });
        fields.push(node('label', { className:'check' }, [favorites, words.effectFavorites]));
      }
      const index = this.#lightEffectGroup;
      const group = groups[index];
      const reported = new Set(source.options);
      const categoryPicker = mark(select([
        ...groups.map(({ title }, index) => [String(index), title]),
        ...(source.options.length ? [['new', words.newEffectGroup]] : []),
      ], group ? String(index) : 'new'), 'category');
      categoryPicker.addEventListener('change', () => {
        this.#lightEffectGroup = categoryPicker.value === 'new' ? groups.length : Number(categoryPicker.value);
        refresh(true, 'category');
      });
      if (groups.length) fields.push(field(words.effectGroup, categoryPicker));
      if (!source.options.length) fields.push(node('p', { textContent: words.noEffectOptions }));

      const name = mark(node('input', { type: 'text', value: group?.title ?? '', maxLength: 80 }), 'name');
      const remaining = source.options.filter(effect => !group?.effects.some(item => item.effect === effect));
      if (group || remaining.length) fields.push(field(words.effectGroupName, name));
      if (group) {
        const update = (next, target) => {
          setGroups(groups.map((entry, i) => i === index ? next : entry));
          if (target) refresh(true, target);
        };
        name.addEventListener('input', () => {
          const liveGroup = groupsFor(entity)[index];
          const title = name.value.trim();
          if (!title || title === liveGroup.title) return;
          update({ ...liveGroup, title });
          if (categoryPicker.selectedOptions[0]) categoryPicker.selectedOptions[0].textContent = title;
        });
        name.addEventListener('change', () => { name.value = groupsFor(entity)[index].title; });
        fields.push(orderedList(group.effects.map(item => ({
          id: item.effect, name: item.name || item.effect, item,
          secondary: [item.name && item.name !== item.effect ? item.effect : '', !reported.has(item.effect) ? words.unavailableEffect : '']
            .filter(Boolean).join(' · '),
        })), (items, target) => update({
          ...groupsFor(entity)[index], effects: items.map(({ item }) => item),
        }, target || 'category'), words, words.removeEffect, true, 'effect'));
        fields.push(node('div', { className: 'actions' }, [button(words.removeEffectGroup, () => {
          this.#lightEffectGroup = Math.max(0, index - 1);
          setGroups(groups.filter((_, i) => i !== index));
          refresh(true, groups.length > 1 ? 'category' : 'name');
        })]));
      }
      if (remaining.length) {
        const add = addPicker(words.availableEffect, remaining.map(effect => [effect, effect]),
          group ? words.addEffect : words.addEffectGroup, words.chooseEffect, effect => {
            if (!optionsFor(entity).includes(effect)) {
              refresh(true, 'category');
              return;
            }
            if (group) {
              const liveGroup = groupsFor(entity)[index];
              setGroups(groupsFor(entity).map((entry, i) => i === index
                ? { ...liveGroup, effects: [...liveGroup.effects, { effect }] } : entry));
            } else {
              const title = name.value.trim();
              if (!title) return focusSetting(name);
              this.#lightEffectGroup = groups.length;
              setGroups([...groups, { title, effects: [{ effect }] }]);
            }
            refresh(true, 'add-effect');
          });
        mark(add.input, 'add-effect');
        fields.push(add.wrapper);
      }
      panel.replaceChildren(...fields);
      focus(focusKey);
    };
    this.#refreshLightEffects = refresh;
    refresh(true);
    return panel;
  }

  #wallpaperPanel(words, language) {
    const current = () => normalizeSharedWallpapers(this.#config.shared_wallpapers);
    const background = select([], '');
    const updateBackground = () => {
      const choices = [
        ...Object.entries(BACKGROUNDS).map(([id, names]) => [id, names[language]]),
        ...current().map(({ id, name }) => [id, name]),
      ];
      background.replaceChildren(...choices.map(([id, name]) => option(id, name)));
      const selected = this.#config.background;
      background.value = choices.some(([id]) => id === selected) ? selected : 'aurora';
    };
    updateBackground();
    background.addEventListener('change', () => this.#commit({ background: background.value }));

    const editList = () => {
      const panel = node('div', { className:'stack' });
      let selected = '';
      function focus(target) {
        requestAnimationFrame(() => target.isConnected && target.focus({ preventScroll:true }));
      }
      const render = (focusChoice = false) => {
        const photos = current();
        const record = photos.find(photo => photo.id === selected);
        const picker = select([['', words.newWallpaper], ...photos.map(({id, name}) => [id, name])], record?.id ?? '');
        picker.addEventListener('change', () => { selected = picker.value; render(true); });
        const name = node('input', { value:record?.name ?? '', maxLength:80, required:true });
        const path = node('input', { value:record?.path ?? '', placeholder:'/local/wallpapers/photo.webp',
          maxLength:512, dir:'ltr', required:true });
        const preview = node('input', { value:record?.preview ?? '', placeholder:'/local/wallpapers/preview.webp',
          maxLength:512, dir:'ltr' });
        const validation = node('p', { className: 'error', hidden: true, tabIndex: -1 });
        validation.setAttribute('role', 'status');
        const inputs = [name, path, preview];
        for (const input of inputs) input.addEventListener('input', () => {
          input.setCustomValidity('');
          validation.hidden = true;
        });
        const save = button(record ? words.updateWallpaper : words.addWallpaper, () => {
          for (const item of [path, preview]) {
            const value = item.value.trim();
            if ((item.required || value) && !normalizeSharedWallpaperPath(value)) item.setCustomValidity(words.invalidWallpaperPath);
          }
          if (!name.value.trim()) name.setCustomValidity(words.wallpaperName);
          const invalid = inputs.find(input => !input.checkValidity());
          if (invalid) {
            validation.textContent = invalid.validationMessage;
            validation.hidden = false;
            focusSetting(validation);
            return;
          }
          const random = record ? null : crypto.getRandomValues(new Uint32Array(2));
          const id = record?.id ?? 'shared-' + Array.from(random, value => value.toString(36)).join('-');
          const [photo] = normalizeSharedWallpapers([{ id, name:name.value, path:path.value.trim(), preview:preview.value.trim() }]);
          if (!photo) return;
          selected = id;
          this.#commit({ shared_wallpapers:record ? photos.map(item => item.id === id ? photo : item) : [...photos, photo] });
          updateBackground();
          render(true);
        });
        const actions = node('div', { className:'actions' }, [save]);
        if (record) actions.append(button(words.removeWallpaper, () => {
          selected = '';
          const remaining = photos.filter(photo => photo.id !== record.id);
          const helpers = normalizeAppearanceHelpers(this.#config.appearance_helpers, remaining);
          this.#commit({
            shared_wallpapers:remaining,
            ...(this.#config.appearance_helpers && { appearance_helpers:Object.keys(helpers).length ? helpers : undefined }),
            ...(this.#config.background === record.id && { background:'aurora' }),
          });
          updateBackground();
          render(true);
        }));
        panel.replaceChildren(field(words.sharedWallpaperItem, picker), field(words.wallpaperName, name),
          field(words.wallpaperPath, path), field(words.wallpaperPreview, preview), validation, actions);
        if (focusChoice) focus(picker);
      };
      render();
      return [node('p', { textContent:words.wallpaperHint }), panel];
    };

    return [field(words.background, background),
      disclosure(words.sharedWallpaper, this.#open.sharedWallpapers, open => { this.#open.sharedWallpapers = open; }, editList)];
  }

  #appearanceHelpersPanel(words, language) {
    const panel = node('div', { className:'stack' });
    const fields = [['background', words.background], ['shape', words.shape], ['layout', words.layout]];
    const local = words.appearanceNotShared;
    const photos = () => normalizeSharedWallpapers(this.#config.shared_wallpapers);
    const bindings = () => normalizeAppearanceHelpers(this.#config.appearance_helpers, photos());
    const store = (key, entity, options) => {
      const current = bindings();
      const next = normalizeAppearanceHelpers({ ...current, [key]:{ entity, options } }, photos());
      if (JSON.stringify(current) !== JSON.stringify(next)) {
        this.#commit({ appearance_helpers:Object.keys(next).length ? next : undefined });
      }
    };

    let painted;
    const draw = () => {
      const key = this.#appearanceHelperSetting;
      const current = bindings();
      const selected = field => this.#appearanceHelperDrafts.get(field) ?? current[field]?.entity ?? '';
      const entity = selected(key);
      const occupied = new Set(fields.filter(([field]) => field !== key).map(([field]) => selected(field)));
      const hidden = new Set(configuredIds(this.#config.hidden_entities));
      const choices = entityOptions(this.#hass, new Set(['input_select'])).filter(([id]) => !occupied.has(id) &&
        isVisibleEntity(id, this.#hass.states, this.#hass.entities, hidden));
      const visible = choices.some(([id]) => id === entity);
      const reported = visible ? this.#hass.states[entity]?.attributes?.options : undefined;
      const helperChoices = new Set(Array.isArray(reported) ? reported.filter(value => typeof value === 'string' && value.trim()) : []);
      const mapped = new Map(Object.entries(current[key]?.entity === entity ? current[key].options : {})
        .map(([value, native]) => [native, value]));
      const shared = photos();
      const names = key === 'background' ? Object.fromEntries([
        ...Object.entries(BACKGROUNDS).map(([id, labels]) => [id, labels[language]]),
        ...shared.map(({ id, name }) => [id, name]),
      ]) : key === 'shape' ? { soft:words.soft, circle:words.circle, square:words.square }
        : { classic:words.classic, header:words.header };
      const values = appearanceHelperChoices(key, shared).map(id => [id, names[id] ?? id]);
      const signature = JSON.stringify([key, entity, choices, [...helperChoices], [...mapped], values]);
      if (signature === painted) return;
      painted = signature;
      const focus = this.shadowRoot.activeElement?.dataset.appearanceHelperFocus;

      const setting = select(fields, key);
      setting.dataset.appearanceHelperFocus = 'setting';
      setting.addEventListener('change', () => {
        this.#appearanceHelperSetting = setting.value;
        draw();
      });
      const helper = select([['', local], ...choices, ...(entity && !visible ? [[entity, entity + ' · ' + words.missing]] : [])], entity);
      helper.dataset.appearanceHelperFocus = 'helper';
      helper.addEventListener('change', () => {
        this.#appearanceHelperDrafts.set(key, helper.value);
        store(key, helper.value, {});
        draw();
      });
      const assigned = new Set(mapped.values());
      const rows = [...new Set([...helperChoices, ...mapped.keys()])].map(choice => {
        const value = mapped.get(choice) ?? '';
        const reportedChoice = helperChoices.has(choice);
        const options = values.filter(([id]) => id === value || (reportedChoice && !assigned.has(id)));
        const input = select([['', local], ...options], value);
        input.dataset.appearanceHelperFocus = 'option:' + choice;
        input.addEventListener('change', () => {
          const next = new Map(mapped);
          if (input.value) next.set(choice, input.value);
          else next.delete(choice);
          store(key, entity, Object.fromEntries([...next].map(([native, id]) => [id, native])));
          draw();
        });
        return field(reportedChoice ? choice : choice + ' · ' + words.missing, input);
      });
      panel.replaceChildren(field(words.appearanceSetting, setting), field(words.appearanceHelper, helper),
        node('div', { className:'stack appearance-helper-options' }, rows),
        ...(entity && !rows.length ? [node('p', { textContent:words.appearanceHelperEmpty })] : []));
      if (focus) [...panel.querySelectorAll('select')].find(input =>
        input.dataset.appearanceHelperFocus === focus)?.focus({ preventScroll:true });
    };
    this.#refreshAppearanceHelpers = draw;
    draw();
    return [node('p', { textContent:words.appearanceHelperHint }), panel];
  }

  #popupCloseRoutes(value, aliases) {
    const routes = normalizePopupAliasCloseRoutes(value, normalizePopupAliases(aliases));
    return Object.keys(routes).length ? routes : undefined;
  }

  #popupLinksPanel(words, language) {
    const savedLinks = () => {
      const value = this.#config.popup_aliases;
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    };
    const entry = node('select', { dir:'ltr' });
    const fragment = node('input', { dir:'ltr', maxLength:512, autocapitalize:'none', spellcheck:false, placeholder:'#old-room' });
    const target = node('select');
    const closeTarget = node('select');
    const closeField = field(words.popupLinkClose, closeTarget);
    const error = node('p', { className:'room-add-hint' });
    error.setAttribute('role', 'status');
    const savedCloses = () => this.#popupCloseRoutes(this.#config.popup_alias_close_routes, savedLinks()) ?? {};
    const targetLabel = item => {
      const name = item.kind === 'panel' ? item.name || languages[language][item.panelKind] : item.name;
      const caption = item.roomName ? name + ' · ' + item.roomName : name;
      const titles = languages[language];
      if (item.detail === 'schedule/new') return titles.boiler_schedule_new + ' · ' + caption;
      if (item.detail === 'schedule/edit') return titles.boiler_schedule_edit + ' · ' + caption;
      return item.detail === 'schedule' ? titles.boiler_schedule + ' · ' + caption : caption;
    };
    let renderedTargets;
    const updateTargets = value => {
      const destinations = popupAliasDestinations(this.#config, this.#hass);
      const allowed = new Set(destinations.map(item => item.fragment));
      const unavailable = value && !allowed.has(value) ? value : '';
      const signature = JSON.stringify([destinations, unavailable]);
      if (signature !== renderedTargets) {
        const groups = [['room', words.popupLinkRooms], ['device', words.popupLinkDevices], ['panel', words.popupLinkScreens]];
        const choices = groups.flatMap(([kind, label]) => {
          const entries = destinations.filter(item => item.kind === kind).map(item => {
            return { id: item.fragment, identifier: item.entity ?? item.room ?? item.panel, name:targetLabel(item) };
          });
          if (!entries.length) return [];
          const names = distinctEditorLabels(entries, new Map(entries.map(item => [item.id, item.identifier])));
          return [node('optgroup', { label }, entries.map(item => option(item.id, names.get(item.id))))];
        });
        if (unavailable) choices.push(option(unavailable, words.popupLinkUnavailable + ' · ' + unavailable));
        target.replaceChildren(option('', words.popupLinkChoose), ...choices);
        renderedTargets = signature;
      }
      target.value = value;
      return { allowed, destinations };
    };
    const updateCloseTargets = (selected, destinations) => {
      const from = parsePopupRoute(target.value);
      const available = new Map(destinations.filter(item => isPopupAliasCloseRoute(from, parsePopupRoute(item.fragment)))
        .map(item => [item.fragment, targetLabel(item)]));
      const links = savedLinks();
      const canonicalDestinations = new Set(destinations.map(item => item.fragment));
      const options = new Map(available);
      for (const [alias, canonical] of Object.entries(links)) {
        if (available.has(canonical) && !canonicalDestinations.has(alias)) {
          options.set(alias, available.get(canonical) + ' · ' + alias);
        }
      }
      const canonical = Object.hasOwn(links, selected) ? links[selected] : selected;
      if (selected && !options.has(selected) && isPopupAliasCloseRoute(from, parsePopupRoute(canonical))) {
        options.set(selected, words.popupLinkUnavailable + ' · ' + selected);
      }
      closeField.hidden = options.size === 0;
      closeTarget.replaceChildren(option('', words.popupLinkHome), ...[...options].map(([hash, name]) => option(hash, name)));
      closeTarget.value = options.has(selected) ? selected : '';
    };
    const remember = (links, closes, selected) => {
      this.#commit({ popup_aliases:Object.keys(links).length ? links : undefined,
        popup_alias_close_routes:this.#popupCloseRoutes(closes, links) });
      draw(selected);
    };
    const apply = button(words.popupLinkAdd, () => {
      const source = fragment.value.trim();
      const destination = target.value;
      const existing = entry.value;
      const links = savedLinks();
      const { allowed } = updateTargets(destination);
      if (!isPopupFragment(source)) error.textContent = words.popupLinkInvalid;
      else if (allowed.has(source) || source !== existing && Object.hasOwn(links, source)) error.textContent = words.popupLinkConflict;
      else if (!allowed.has(destination)) error.textContent = words.popupLinkSelect;
      else {
        const pairs = Object.entries(links);
        const next = Object.fromEntries(existing ? pairs.map(([key, value]) => key === existing ? [source, destination] : [key, value])
          : [...pairs, [source, destination]]);
        if (normalizePopupAliases(next)[source] !== destination) {
          error.textContent = words.popupLinkLimit;
          return;
        }
        const saved = savedCloses();
        const closes = Object.fromEntries(Object.entries(saved).filter(([alias]) => alias !== existing)
          .map(([alias, close]) => [alias, existing && close === existing ? source : close]));
        if (closeTarget.value) closes[source] = closeTarget.value;
        if (source !== existing || links[source] !== destination || saved[source] !== closes[source]) {
          remember(next, closes, source);
        } else error.textContent = '';
      }
    });
    const remove = button(words.popupLinkRemove, () => {
      const selected = entry.value;
      const links = { ...savedLinks() };
      const canonical = links[selected];
      const closes = Object.fromEntries(Object.entries(savedCloses()).filter(([alias]) => alias !== selected)
        .map(([alias, close]) => [alias, close === selected ? canonical : close]));
      delete links[selected];
      remember(links, closes, '');
      entry.focus({ preventScroll:true });
    });
    const draw = selected => {
      const links = savedLinks();
      const entries = Object.keys(links).filter(isPopupFragment);
      entry.replaceChildren(option('', words.popupLinkNew), ...entries.map(alias => option(alias, alias)));
      entry.value = entries.includes(selected) ? selected : '';
      fragment.value = entry.value;
      const destination = links[entry.value];
      const { destinations } = updateTargets(typeof destination === 'string' ? destination : '');
      updateCloseTargets(savedCloses()[entry.value], destinations);
      apply.textContent = entry.value ? words.popupLinkUpdate : words.popupLinkAdd;
      remove.hidden = !entry.value;
      error.textContent = '';
    };
    entry.addEventListener('change', () => draw(entry.value));
    target.addEventListener('focus', () => {
      const { destinations } = updateTargets(target.value);
      updateCloseTargets(closeTarget.value, destinations);
    });
    target.addEventListener('change', () => updateCloseTargets(closeTarget.value, popupAliasDestinations(this.#config, this.#hass)));
    fragment.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      apply.click();
    });
    draw('');
    return [node('div', { className:'stack' }, [field(words.popupLinkEntry, entry), field(words.popupLinkFragment, fragment),
      field(words.popupLinkDestination, target), closeField, node('div', { className:'actions' }, [apply, remove]), error])];
  }

  #toolbarEditor(words, language, target) {
    const editor = buildToolbarEditor({
      config:this.#config, hass:this.#hass, locale:language, viewState:this.#toolbarView, target,
      onChange:value => this.#commit({ toolbar:value }),
      onOverridesChange:value => this.#commit({ toolbar_overrides:value }),
    });
    if (target) return editor;
    return node('div', { className:'stack' }, [
      disclosure(words.popupLinks, this.#open.popupLinks, open => { this.#open.popupLinks = open; },
        () => this.#popupLinksPanel(words, language)),
      editor,
    ]);
  }

  render() {
    if (!this.isConnected) return;
    this.#registryRefreshPending = false;
    this.#editedSectionHeading = undefined;
    const language = languageFor(this.#config.locale, this.#hass);
    const words = WORDS[language];
    if (this.#toolbarContext) {
      const { target } = this.#toolbarContext;
      const form = node('form', { dir:language === 'he' ? 'rtl' : 'ltr', tabIndex:-1 },
        [this.#toolbarEditor(words, language, target)]);
      form.dataset.toolbarContext = target ? 'panel' : 'full';
      form.addEventListener('submit', event => event.preventDefault());
      this.shadowRoot.replaceChildren(node('style', { textContent: CSS + GLASS_EDITOR_CSS + iconKeyboardStyles + COMPACT_EDITOR_CSS }), form);
      return;
    }
    if (this.#roomContext) {
      const areas = dashboardRoomOptions(this.#config, this.#hass, { includeUnassigned: true });
      const room = areas.find(item => item.id === this.#roomEditing);
      const children = this.#roomContext === 'manage' ? this.#roomsPanel(words, language, { managementOnly: true }) :
        this.#roomContext === 'templates' ? [this.#roomTemplatesPanel(words, language, this.#roomEditing, { heading: true })] :
          this.#roomContext === 'create' ? [this.#customRoomForm(areas, selectedRoomIds(this.#config), words, { focused: true })] :
          room ? [this.#roomContentsPanel(room, words, language, { withAdd: true, areas })] :
            [node('p', { textContent: words.noRooms })];
      const form = node('form', { dir: language === 'he' ? 'rtl' : 'ltr' }, children);
      form.addEventListener('submit', event => event.preventDefault());
      this.shadowRoot.replaceChildren(node('style', { textContent: CSS + ROOM_CSS + GLASS_EDITOR_CSS + iconKeyboardStyles + COMPACT_EDITOR_CSS }), form);
      return;
    }
    const general = () => {
      const title = node('input', { value: this.#config.title ?? '', maxLength: 80 });
      title.addEventListener('change', () => this.#commit({ title: title.value.trim() }));
      const locale = select([['auto', words.automatic], ['en', 'English'], ['he', 'עברית']], this.#config.locale ?? 'auto');
      locale.addEventListener('change', () => { this.#commit({ locale: locale.value }); this.render(); });
      const localeField = field(words.language, locale);
      localeField.classList.add('setup-index-language');
      return [node('div', { className: 'setup-index-fields' }, [field(words.title, title), localeField])];
    };
    const appearance = (label, key, options, fallback) => {
      const input = select(options, this.#config[key] ?? fallback);
      input.addEventListener('change', () => this.#commit({ [key]: input.value }));
      return field(label, input);
    };
    const pane = (text, key, build) => disclosure(text, this.#open[key], open => { this.#open[key] = open; }, build);
    const lightEffects = node('div');
    this.#refreshLightEffects = undefined;
    this.#refreshAppearanceHelpers = undefined;
    this.#refreshRoomPanelLinks = undefined;
    const showLightEffects = () => {
      if (!lightEffects.childElementCount) {
        lightEffects.append(this.#lightEffectPanel(discoverRooms(this.#config, this.#hass, language), words));
      }
    };
    if (this.#open.lightEffects) showLightEffects();
    const profilePane = pane(words.profiles, 'profiles', () => this.#profilePane(words));
    profilePane.dataset.profileEditor = '';
    const category = (name, panes) => node('section', { className: 'setup-category' }, [
      node('h3', { className: 'setup-category-heading', textContent: name }),
      node('div', { className: 'setup-index-menu' }, panes),
    ]);
    const form = node('form', { className: 'setup-index', dir: language === 'he' ? 'rtl' : 'ltr' }, [
      category(words.setupRoomsAndDevices, [
        pane(words.areas, 'rooms', () => this.#roomsPanel(words, language)),
        pane(words.shortcuts, 'shortcuts', () =>
          [node('div', { className: 'stack' }, this.#shortcutPanel(words, language))]),
        pane(words.devices, 'devices', () => {
          const options = entityOptions(this.#hass);
          return [this.#entityMulti(words.hidden, 'hidden_entities', words, options),
            this.#entityMulti(words.included, 'included_entities', words, options)];
        }),
      ]),
      category(words.setupDashboard, [
        pane(words.setupGeneral, 'general', general),
        pane(words.appearance, 'appearance', () =>
          [node('div', { className: 'stack' }, [
            ...this.#wallpaperPanel(words, language),
            appearance(words.layout, 'layout', [['classic', words.classic], ['header', words.header]], 'classic'),
            appearance(words.shape, 'shape', [['soft', words.soft], ['circle', words.circle], ['square', words.square]], 'soft'),
            checkbox(words.wideAlignment, this.#config.wide_alignment === 'left',
              enabled => this.#commit({wide_alignment:enabled ? 'left' : undefined})),
            checkbox(words.appearanceSync, this.#config.appearance_sync === true,
              value => this.#commit({appearance_sync:value})),
            pane(words.appearanceHelpers, 'appearanceHelpers', () => this.#appearanceHelpersPanel(words, language)),
            checkbox(words.fullscreen, this.#config.fullscreen === true, value => this.#commit({fullscreen:value})),
          ])]),
        pane(words.toolbar, 'toolbar', () => [this.#toolbarEditor(words, language)]),
        pane(words.overview, 'overview', () => {
          const rooms = discoverRooms(this.#config, this.#hass, language);
          const options = rooms.flatMap(room =>
            room.entities.map(device => [device.entity, (device.name || device.entity) + ' · ' + room.name]));
          return [node('p', { textContent: words.overviewHint }), this.#entityMulti(words.overviewDevices, 'overview_entities', words, options)];
        }),
      ]),
      category(words.setupAdvancedControls, [
        disclosure(words.lightEffects, this.#open.lightEffects, open => {
          this.#open.lightEffects = open;
          if (open) showLightEffects();
          else {
            lightEffects.replaceChildren();
            this.#refreshLightEffects = undefined;
            this.#scriptRegistry.dispose();
          }
        }, [lightEffects]),
        profilePane,
      ]),
    ]);
    form.addEventListener('submit', event => event.preventDefault());
    this.shadowRoot.replaceChildren(node('style', { textContent: CSS + ROOM_CSS + GLASS_EDITOR_CSS + SETUP_INDEX_CSS + iconKeyboardStyles + COMPACT_EDITOR_CSS }), form);
  }
}
