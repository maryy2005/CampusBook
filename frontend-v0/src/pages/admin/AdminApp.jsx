import { useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { USE_MOCKS } from '../../config/api';
import { useAsync } from '../../hooks/useAsync';
import { resourceService } from '../../services/resourceService';
import { today } from '../../utils/time';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen, CalendarDays, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Command, Download, Filter, LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Search, Settings, ShieldCheck, SlidersHorizontal, Trash2, Users, Wrench, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Logo from '../../components/common/Logo';
import { previewNotifications, previewReservations, previewResources, previewUsers, reservationTrend } from '../../data/adminPreview';
import { minutesToTime, timeToMinutes } from '../../utils/adminTime';

const navigation = [
  { label: 'Vue dâ€™ensemble', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Utilisateurs', path: '/admin/users', icon: Users },
  { label: 'Ressources', path: '/admin/resources', icon: BookOpen },
  { label: 'RÃ©servations', path: '/admin/reservations', icon: CalendarDays, count: 4 },
  { label: 'Notifications', path: '/admin/notifications', icon: Bell },
  { label: 'ParamÃ¨tres', path: '/admin/settings', icon: Settings },
];
const statusClass = (status) => status === 'ApprouvÃ©e' || status === 'Actif' ? 'admin-status admin-status--good' : status === 'En attente' ? 'admin-status admin-status--pending' : status === 'RefusÃ©e' || status === 'Inactif' ? 'admin-status admin-status--muted' : 'admin-status admin-status--neutral';
const dateLabel = (date) => new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

export default function AdminApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const page = location.pathname.split('/')[2] || 'dashboard';
  const { logout, revision } = useApp();
  const resourceLoad = useAsync(() => USE_MOCKS || (page !== 'dashboard' && page !== 'resources') ? Promise.resolve(null) : resourceService.getAdminResources(), [revision, page]);
  const liveResourceRows = useMemo(() => Array.isArray(resourceLoad.data) ? resourceLoad.data.map((resource) => {
    const booked = Array.isArray(resource.booked) ? resource.booked.length : 0;
    return { ...resource, reservations: booked, status: resource.active ? 'Actif' : 'Inactif' };
  }) : [], [resourceLoad.data]);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState(previewUsers);
  const [previewResourceRows, setPreviewResourceRows] = useState(previewResources);
  const [reservations, setReservations] = useState(previewReservations);
  const [notifications, setNotifications] = useState(previewNotifications);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = navigation.find((item) => item.path.endsWith(page))?.label || 'Vue dâ€™ensemble';
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2800); };
  const closeModal = () => { setModal(null); setSelected(null); };
  const filtered = (rows, keys) => rows.filter((row) => keys.some((key) => String(row[key] ?? '').toLowerCase().includes(search.toLowerCase())));
  const updateReservation = (id, status) => { setReservations((items) => items.map((item) => item.id === id ? { ...item, status } : item)); notify(`RÃ©servation ${status.toLowerCase()}.`); };
  const removeUser = (id) => { setUsers((items) => items.filter((item) => item.id !== id)); closeModal(); notify('Utilisateur supprimÃ© de la prÃ©visualisation.'); };
  const pageContent = useMemo(() => ({
    dashboard: <Dashboard reservations={reservations} users={users} resources={USE_MOCKS ? previewResourceRows : liveResourceRows} onNavigate={navigate} onStatus={updateReservation} />,
    users: <UsersPage rows={filtered(users, ['firstName', 'lastName', 'email', 'id'])} all={users} onSearch={setSearch} search={search} onEdit={(row) => { setSelected(row); setModal('user'); }} onDelete={(row) => { setSelected(row); setModal('delete-user'); }} onDetails={(row) => { setSelected(row); setModal('user-detail'); }} onAdd={() => { setSelected(null); setModal('user'); }} />,
    resources: USE_MOCKS
      ? <ResourcesPage rows={filtered(previewResourceRows, ['name', 'location', 'id', 'category'])} search={search} onSearch={setSearch} liveData={false} onEdit={(row) => { setSelected(row); setModal('resource'); }} onDelete={(row) => { setSelected(row); setModal('delete-resource'); }} onDetails={(row) => { setSelected(row); setModal('resource-detail'); }} onAdd={() => { setSelected(null); setModal('resource'); }} />
      : resourceLoad.error || (!resourceLoad.loading && !Array.isArray(resourceLoad.data))
        ? <section className="admin-panel data-panel" role="alert"><strong>Impossible de charger le catalogue de ressources.</strong><p>{resourceLoad.error?.message || 'La rÃ©ponse du service Resource ne correspond pas au contrat attendu.'}</p><button className="admin-button admin-button--quiet" type="button" onClick={resourceLoad.reload}>RÃ©essayer</button></section>
        : resourceLoad.loading && !resourceLoad.data
          ? <section className="admin-panel data-panel" role="status">Chargement du catalogue de ressourcesâ€¦</section>
          : <ResourcesPage rows={filtered(liveResourceRows, ['name', 'location', 'id', 'category'])} search={search} onSearch={setSearch} liveData onEdit={(row) => { setSelected(row); setModal('resource'); }} onDelete={(row) => { setSelected(row); setModal('delete-resource'); }} onDetails={(row) => { setSelected(row); setModal('resource-detail'); }} onAdd={() => { setSelected(null); setModal('resource'); }} onToggleStatus={toggleResourceStatus} />,
    reservations: <ReservationsPage rows={filtered(reservations, ['id', 'student', 'resource', 'email'])} search={search} onSearch={setSearch} onStatus={updateReservation} onDetails={(row) => { setSelected(row); setModal('reservation-detail'); }} />,
    notifications: <NotificationsPage rows={notifications} onRead={(id) => setNotifications((items) => items.map((item) => item.id === id ? { ...item, read: true } : item))} onAll={() => setNotifications((items) => items.map((item) => ({ ...item, read: true })))} />,
    settings: <SettingsPage onSave={() => notify('ParamÃ¨tres enregistrÃ©s dans cette prÃ©visualisation.')} />,
  })[page] || null, [page, reservations, users, previewResourceRows, liveResourceRows, search, notifications, resourceLoad.data, resourceLoad.error, resourceLoad.loading, resourceLoad.reload]);

  function saveUser(event) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const value = { id: selected?.id || `U-${Date.now().toString().slice(-4)}`, firstName: form.get('firstName'), lastName: form.get('lastName'), email: form.get('email'), role: form.get('role'), status: form.get('status'), joined: selected?.joined || new Date().toISOString().slice(0, 10) };
    setUsers((rows) => selected ? rows.map((row) => row.id === selected.id ? value : row) : [value, ...rows]); closeModal(); notify(selected ? 'Profil mis Ã  jour.' : 'Utilisateur ajoutÃ© Ã  la prÃ©visualisation.');
  }
  async function saveResource(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const resourceId = selected?.id;
    const isEditing = Boolean(resourceId);

    const value = {
      ...(selected || {}),
      id: form.get('id') || resourceId || `RES-${Date.now()}`,
      name: form.get('name'),
      category: form.get('category'),
      location: form.get('location'),
      summary: form.get('summary'),
      opening: timeToMinutes(form.get('opening')),
      closing: timeToMinutes(form.get('closing')),
      maxHours: Number(form.get('maxHours')),
      capacity: form.get('capacity') ? Number(form.get('capacity')) : null,
      access: form.get('access'),
      active: form.get('status') === 'Actif',
      status: form.get('status'),
      masculine: selected?.masculine ?? true,
      reservations: selected?.reservations || 0,
      specs: String(form.get('specs') || '')
        .split('\n')
        .map((line) => line.split(':'))
        .filter(([label, value]) => label?.trim() && value?.trim())
        .map(([label, value]) => [label.trim(), value.trim()]),
    };

    try {
      if (USE_MOCKS) {
        setPreviewResourceRows((rows) =>
          isEditing
            ? rows.map((row) => row.id === resourceId ? value : row)
            : [value, ...rows]
        );
      } else if (isEditing) {
        await resourceService.updateResource(resourceId, value);
        resourceLoad.reload();
      } else {
        await resourceService.createResource(value);
        resourceLoad.reload();
      }

      closeModal();
      notify(isEditing ? 'Ressource modifiée avec succès.' : 'Ressource ajoutée avec succès.');
    } catch (error) {
      notify(`Erreur : ${error.message}`);
    }
  }

  async function deleteResource() {
    try {
      if (USE_MOCKS) {
        setPreviewResourceRows((rows) => rows.filter((row) => row.id !== selected.id));
      } else {
        await resourceService.deleteResource(selected.id);
        resourceLoad.reload();
      }

      closeModal();
      notify('Ressource supprimée avec succès.');
    } catch (error) {
      notify(`Erreur : ${error.message}`);
    }
  }

  async function toggleResourceStatus(resource) {
    try {
      await resourceService.updateResourceStatus(resource.id, !resource.active);
      resourceLoad.reload();
      notify(resource.active ? 'Ressource désactivée.' : 'Ressource activée.');
    } catch (error) {
      notify(`Erreur : ${error.message}`);
    }
  }
  const signOut = () => { logout(); navigate('/connexion'); };

  return <div className={`admin-shell ${collapsed ? 'admin-shell--collapsed' : ''}`}>
    <aside className={`admin-sidebar ${mobileOpen ? 'admin-sidebar--open' : ''}`}><div className="admin-brand"><Link to="/" aria-label="CampusBook"><Logo /></Link><button className="admin-collapse" type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Ouvrir le menu latÃ©ral' : 'RÃ©duire le menu latÃ©ral'}><ChevronLeft size={17} /></button></div><div className="admin-workspace"><span className="workspace-mark">U</span><span><strong>Campus Ibn Zohr</strong><small>Administration</small></span><ChevronDown size={16} /></div><span className="admin-nav-caption">ESPACE DE TRAVAIL</span><nav className="admin-nav" aria-label="Navigation administrateur">{navigation.map(({ label, path, icon: Icon, count }) => <NavLink key={path} to={path} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)} className={({ isActive }) => `admin-nav__link ${isActive ? 'is-active' : ''}`}><Icon size={18} /><span>{label}</span>{count && <b>{count}</b>}</NavLink>)}</nav><div className="sidebar-bottom"><div className="help-card"><span><CircleHelp size={17} /></span><strong>Besoin dâ€™aide ?</strong><small>Consultez le guide administrateur.</small><button type="button" onClick={() => notify('Le guide sera disponible dans une prochaine version.')}>Ouvrir le guide <ArrowRight size={14} /></button></div><button className="admin-profile" type="button" onClick={signOut}><span className="profile-avatar">AD</span><span><strong>Admin Campus</strong><small>Administrateur</small></span><LogOut size={16} /></button></div></aside>
    {mobileOpen && <button className="mobile-scrim" type="button" aria-label="Fermer le menu" onClick={() => setMobileOpen(false)} />}
    <main className="admin-main"><header className="admin-topbar"><div className="admin-topbar__left"><button className="mobile-menu" type="button" aria-label="Ouvrir le menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="admin-breadcrumb"><span>CampusBook</span><ChevronRight size={14} /><strong>{title}</strong></div></div><div className="admin-topbar__actions"><label className="admin-search"><Search size={16} /><input aria-label="Rechercher dans la page" placeholder="Rechercherâ€¦" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>âŒ˜ K</kbd></label><button className="topbar-icon has-dot" aria-label="Ouvrir les notifications" type="button" onClick={() => navigate('/admin/notifications')}><Bell size={18} /></button><span className="topbar-divider" /><button className="topbar-user" type="button" onClick={signOut}><span className="profile-avatar">AD</span><span>Admin Campus</span><ChevronDown size={14} /></button></div></header><section className="admin-content"><div className="admin-page-heading"><div><span className="overline">ESPACE ADMINISTRATEUR <i>Â·</i> CAMPUS IBN ZOHR</span><h1>{page === 'dashboard' ? 'Votre campus en un coup dâ€™Å“il.' : title}</h1><p>{page === 'dashboard' ? 'Voici ce qui se passe sur votre campus aujourdâ€™hui.' : page === 'users' ? 'GÃ©rez les comptes et les accÃ¨s de la communautÃ©.' : page === 'resources' ? 'Organisez les espaces et Ã©quipements disponibles.' : page === 'reservations' ? 'Suivez les demandes et les crÃ©neaux rÃ©servÃ©s.' : page === 'notifications' ? 'Restez informÃ© des Ã©vÃ©nements de votre campus.' : 'Personnalisez votre espace administrateur.'}</p></div><div className="heading-actions"><button className="admin-button admin-button--quiet" type="button" onClick={() => notify('Les donnÃ©es affichÃ©es sont une prÃ©visualisation locale.')}><Download size={16} /> Exporter</button>{page === 'users' && <button className="admin-button admin-button--primary" type="button" onClick={() => { setSelected(null); setModal('user'); }}><Plus size={17} /> Ajouter un utilisateur</button>}{page === 'resources' && <button className="admin-button admin-button--primary" type="button" onClick={() => { setSelected(null); setModal('resource'); }}><Plus size={17} /> Ajouter une ressource</button>}</div></div>
      <div className="preview-banner"><span className="preview-banner__icon"><Activity size={16} /></span><span><strong>{USE_MOCKS ? 'Mode prÃ©visualisation' : 'Mode API actif'}</strong><small>{USE_MOCKS ? 'Les donnÃ©es et modifications affichÃ©es ici sont des exemples locaux.' : resourceLoad.error ? `Ã‰chec de la lecture GET /resources (${resourceLoad.error.message}) Les autres vues et mutations admin restent en aperÃ§u faute de routes documentÃ©es.` : 'GET /resources?date=â€¦ alimente le catalogue. Les vues utilisateurs, rÃ©servations globales et mutations admin restent en aperÃ§u : leurs routes ne figurent pas dans le contrat documentÃ©.'}</small></span><button type="button" onClick={() => notify('Seule la lecture du catalogue de ressources est dÃ©finie dans le contrat actuel.')}>DÃ©tails API <ArrowRight size={14} /></button></div>
      {pageContent || <div className="admin-panel"><h2>Page indisponible</h2><p>Choisissez une section depuis le menu.</p></div>}
    </section></main>
    {modal && <Modal title={modal === 'user-detail' ? 'Profil utilisateur' : modal === 'resource-detail' ? 'DÃ©tails de la ressource' : modal === 'reservation-detail' ? 'DÃ©tails de la rÃ©servation' : modal === 'user' ? selected ? 'Modifier le profil' : 'Ajouter un utilisateur' : modal === 'resource' ? selected ? 'Modifier la ressource' : 'Ajouter une ressource' : modal === 'delete-user' ? 'Supprimer cet utilisateur ?' : 'Supprimer cette ressource ?'} onClose={closeModal}>{modal === 'user-detail' ? <UserDetail user={selected} reservations={reservations} /> : modal === 'resource-detail' ? <ResourceDetail resource={selected} /> : modal === 'reservation-detail' ? <ReservationDetail reservation={selected} /> : modal === 'user' ? <form className="admin-form" onSubmit={saveUser}><div className="form-two"><label>PrÃ©nom<input required name="firstName" defaultValue={selected?.firstName} /></label><label>Nom<input required name="lastName" defaultValue={selected?.lastName} /></label></div><label>Adresse e-mail<input required type="email" name="email" defaultValue={selected?.email} /></label><div className="form-two"><label>RÃ´le<select name="role" defaultValue={selected?.role || 'Ã‰tudiant'}><option>Ã‰tudiant</option><option>Professeur</option><option>Gestionnaire</option><option>Administrateur</option></select></label><label>Statut<select name="status" defaultValue={selected?.status || 'Actif'}><option>Actif</option><option>En attente</option><option>Inactif</option></select></label></div><ModalActions onCancel={closeModal} submit={selected ? 'Enregistrer' : 'CrÃ©er le profil'} /></form> : modal === 'resource' ? <form className="admin-form" onSubmit={saveResource}><label>Identifiant<input name="id" defaultValue={selected?.id} placeholder="GÃ©nÃ©rÃ© automatiquement si vide" /></label><label>Nom de la ressource<input required name="name" defaultValue={selected?.name} /></label><div className="form-two"><label>CatÃ©gorie<select name="category" defaultValue={selected?.category || 'ROOM'}><option value="ROOM">Salle (ROOM)</option><option value="EQUIPMENT">Ã‰quipement (EQUIPMENT)</option><option value="LAB_KIT">Kit labo (LAB_KIT)</option></select></label><label>Lieu<input required name="location" defaultValue={selected?.location} /></label></div><div className="form-two"><label>Statut<select name="status" defaultValue={selected?.active === false ? 'Inactif' : 'Actif'}><option>Actif</option><option>Inactif</option></select></label><label>Description courte<input required name="summary" defaultValue={selected?.summary} /></label></div><div className="form-two"><label>Ouverture<input type="time" step="3600" required name="opening" defaultValue={minutesToTime(selected?.opening)} /></label><label>Fermeture<input type="time" step="3600" required name="closing" defaultValue={minutesToTime(selected?.closing)} /></label></div><div className="form-two"><label>DurÃ©e max. (heures)<input type="number" min="1" max="24" required name="maxHours" defaultValue={selected?.maxHours || 3} /></label><label>AccÃ¨s<input name="access" defaultValue={selected?.access || 'Ã‰tudiants et professeurs'} /></label></div><div className="form-two"><label>Capacité (personnes)<input type="number" name="capacity" min="1" defaultValue={selected?.capacity || ""} /></label></div><label>SpÃ©cifications<textarea name="specs" rows="3" defaultValue={(selected?.specs || []).map(([label, value]) => `${label}: ${value}`).join('\n')} placeholder={'CapacitÃ©: 40 places\nÃ‰quipement: Tableau blanc'} /></label><p className="form-hint">Horaires convertis en minutes depuis minuit avant lâ€™intÃ©gration API.</p><ModalActions onCancel={closeModal} submit={selected ? 'Enregistrer' : 'CrÃ©er la ressource'} /></form> : <div className="delete-confirm"><p>Cette action est uniquement appliquÃ©e aux donnÃ©es locales de la prÃ©visualisation.</p><ModalActions onCancel={closeModal} onConfirm={modal === 'delete-user' ? () => removeUser(selected.id) : deleteResource} submit="Supprimer" danger /></div>}</Modal>}
    {toast && <div className="admin-toast" role="status"><Check size={17} />{toast}<button type="button" onClick={() => setToast('')} aria-label="Fermer"><X size={15} /></button></div>}
  </div>;
}

function Dashboard({ reservations, users, resources, onNavigate, onStatus }) {
  const statusGroups = [{ name: 'ApprouvÃ©es', status: 'ApprouvÃ©e' }, { name: 'En attente', status: 'En attente' }, { name: 'RefusÃ©es', status: 'RefusÃ©e' }, { name: 'AnnulÃ©es', status: 'AnnulÃ©e' }];
  const pieData = statusGroups.map(({ name, status }) => ({ name, value: reservations.filter((row) => row.status === status).length }));
  const categoryData = [{ name: 'Salles', value: resources.filter((row) => row.category === 'ROOM').length }, { name: 'Ã‰quipements', value: resources.filter((row) => row.category === 'EQUIPMENT').length }, { name: 'Kits labo', value: resources.filter((row) => row.category === 'LAB_KIT').length }];
  const popular = resources.slice().sort((first, second) => second.reservations - first.reservations).slice(0, 4).map((resource) => ({ name: resource.name, value: resource.reservations }));
  const stats = [{ label: 'Utilisateurs', value: users.length, change: 'Comptes de dÃ©monstration', icon: Users, trend: true }, { label: 'Ressources', value: resources.length, change: 'Catalogue exemple', icon: BookOpen, trend: true }, { label: 'RÃ©servations', value: reservations.length, change: 'Demandes en aperÃ§u', icon: CalendarDays, trend: true }, { label: 'En attente', value: pieData[1].value, change: 'Action requise', icon: Clock3, trend: false }, { label: 'ApprouvÃ©es', value: pieData[0].value, change: 'Dans lâ€™aperÃ§u', icon: Check, trend: true }, { label: 'RefusÃ©es', value: pieData[2].value, change: 'Dans lâ€™aperÃ§u', icon: X, trend: false }];
  return <><div className="stat-grid">{stats.map(({ label, value, change, icon: Icon, trend }) => <article className="stat-card" key={label}><div className="stat-card__top"><span>{label}</span><i><Icon size={17} /></i></div><strong>{value}</strong><small className={trend ? 'trend-up' : 'trend-pending'}>{trend ? <ArrowUpRight size={14} /> : <Clock3 size={13} />}{change}<span>{trend ? ' vs. mois dernier' : ''}</span></small></article>)}</div>
    <div className="chart-grid"><section className="admin-panel trend-panel"><div className="panel-heading"><div><h2>ActivitÃ© des rÃ©servations</h2><p>Demande de crÃ©neaux sur les 7 derniers jours</p></div><select aria-label="PÃ©riode"><option>Cette semaine</option><option>Ce mois</option></select></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={reservationTrend} margin={{ top: 14, right: 8, left: -24, bottom: 0 }}><defs><linearGradient id="bookingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3268D5" stopOpacity={0.19} /><stop offset="100%" stopColor="#3268D5" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#E9EEF5" strokeDasharray="3 5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#7A8799', fontSize: 12 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#7A8799', fontSize: 12 }} /><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E4EAF2', boxShadow: '0 8px 28px #142b4a16' }} /><Area isAnimationActive={false} type="monotone" dataKey="value" name="RÃ©servations" stroke="#3268D5" strokeWidth={2.5} fill="url(#bookingFill)" activeDot={{ r: 5 }} /></AreaChart></ResponsiveContainer></div></section>
      <section className="admin-panel status-panel"><div className="panel-heading"><div><h2>Ã‰tat des demandes</h2><p>RÃ©partition de ce mois</p></div><button className="icon-button" aria-label="Plus dâ€™options" type="button"><MoreHorizontal size={19} /></button></div><div className="status-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie isAnimationActive={false} data={pieData} innerRadius={62} outerRadius={84} paddingAngle={4} dataKey="value" stroke="none">{pieData.map((entry, index) => <Cell key={entry.name} fill={['#3268D5', '#24A89A', '#CBD5E2', '#A5B3C3'][index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="status-chart__center"><strong>{reservations.length}</strong><small>Demandes</small></div></div><div className="chart-legend">{pieData.map((item, index) => <div key={item.name}><span><i style={{ backgroundColor: ['#3268D5', '#24A89A', '#CBD5E2', '#A5B3C3'][index] }} />{item.name}</span><strong>{item.value}</strong></div>)}</div></section><section className="admin-panel category-panel"><div className="panel-heading"><div><h2>Ressources par catÃ©gorie</h2><p>RÃ©partition du catalogue</p></div></div><div className="category-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={categoryData} layout="vertical" margin={{ left: 0, right: 12, top: 6, bottom: 0 }}><XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#7A8799', fontSize: 10 }} /><YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#66768B', fontSize: 10 }} width={96} /><Tooltip /><Bar isAnimationActive={false} dataKey="value" name="Ressources" fill="#24A89A" radius={[0, 5, 5, 0]} barSize={13} /></BarChart></ResponsiveContainer></div></section></div>
    <div className="bottom-grid"><section className="admin-panel table-panel"><div className="panel-heading"><div><h2>Demandes rÃ©centes</h2><p>Les derniÃ¨res activitÃ©s de rÃ©servation</p></div><button className="panel-link" type="button" onClick={() => onNavigate('/admin/reservations')}>Tout voir <ArrowRight size={15} /></button></div><div className="table-scroll"><table className="admin-table"><thead><tr><th>RÃ‰FÃ‰RENCE</th><th>DEMANDEUR</th><th>RESSOURCE</th><th>DATE</th><th>STATUT</th></tr></thead><tbody>{reservations.slice(0, 4).map((row) => <tr key={row.id}><td className="table-id">{row.id}</td><td><span className="table-person"><i>{initials(row.student)}</i>{row.student}</span></td><td>{row.resource}</td><td>{dateLabel(row.date)}</td><td><span className={statusClass(row.status)}>{row.status}</span></td></tr>)}</tbody></table></div></section>
      <section className="admin-panel popular-panel"><div className="panel-heading"><div><h2>Ressources populaires</h2><p>Les plus rÃ©servÃ©es cette semaine</p></div><button className="icon-button" type="button" aria-label="Filtrer les ressources"><SlidersHorizontal size={17} /></button></div><div className="popular-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={popular} layout="vertical" margin={{ left: -18, right: 10, top: 4, bottom: 0 }}><XAxis type="number" hide /><YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#66768B', fontSize: 12 }} width={100} /><Tooltip cursor={{ fill: '#F4F7FB' }} /><Bar isAnimationActive={false} dataKey="value" name="RÃ©servations" fill="#24A89A" radius={[0, 5, 5, 0]} barSize={11} /></BarChart></ResponsiveContainer></div></section></div>
    <section className="admin-panel pending-actions"><div className="panel-heading"><div><h2>Actions en attente</h2><p>DÃ©cidez des prochaines demandes de rÃ©servation.</p></div><button className="panel-link" type="button" onClick={() => onNavigate('/admin/reservations')}>Ouvrir les demandes <ArrowRight size={15} /></button></div><div className="pending-actions__list">{reservations.filter((row) => row.status === 'En attente').slice(0, 3).map((row) => <article key={row.id}><span><strong>{row.student}</strong><small>{row.resource} Â· {dateLabel(row.date)}</small></span><button type="button" className="approve-action" onClick={() => onStatus(row.id, 'ApprouvÃ©e')}><Check size={14} /> Approuver</button><button type="button" className="reject-action" onClick={() => onStatus(row.id, 'RefusÃ©e')}>Refuser</button></article>)}</div></section>
    <section className="admin-panel recent-users"><div className="panel-heading"><div><h2>RÃ©cemment inscrits</h2><p>Les derniers membres de votre communautÃ©</p></div><button className="panel-link" type="button" onClick={() => onNavigate('/admin/users')}>GÃ©rer les utilisateurs <ArrowRight size={15} /></button></div><div className="recent-users__list">{users.slice(0, 4).map((user) => <div key={user.id}><i className="table-person__avatar">{initials(`${user.firstName} ${user.lastName}`)}</i><span><strong>{user.firstName} {user.lastName}</strong><small>{user.email}</small></span><span className="recent-role">{user.role}</span><span className={statusClass(user.status)}>{user.status}</span><small>{dateLabel(user.joined)}</small></div>)}</div></section></>;
}

function UsersPage({ rows, all, onSearch, search, onEdit, onDelete, onDetails, onAdd }) {
  const [role, setRole] = useState('Tous les rÃ´les'); const [status, setStatus] = useState('Tous les statuts');
  const visible = rows.filter((row) => (role === 'Tous les rÃ´les' || row.role === role) && (status === 'Tous les statuts' || row.status === status));
  return <section className="admin-panel data-panel"><div className="data-toolbar"><div><strong>{visible.length} utilisateurs</strong><small> sur {all.length} comptes de dÃ©monstration</small></div><div className="filter-row"><label className="table-search"><Search size={15} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Nom, e-mail, IDâ€¦" /></label><label className="select-filter"><Filter size={15} /><select aria-label="Filtrer par rÃ´le" value={role} onChange={(event) => setRole(event.target.value)}><option>Tous les rÃ´les</option><option>Ã‰tudiant</option><option>Professeur</option><option>Gestionnaire</option><option>Administrateur</option></select></label><label className="select-filter"><select aria-label="Filtrer par statut" value={status} onChange={(event) => setStatus(event.target.value)}><option>Tous les statuts</option><option>Actif</option><option>En attente</option><option>Inactif</option></select></label><button className="admin-button admin-button--primary mobile-add" type="button" onClick={onAdd}><Plus size={16} /> Ajouter</button></div></div><div className="table-scroll"><table className="admin-table admin-table--large"><thead><tr><th><input type="checkbox" aria-label="SÃ©lectionner tous les utilisateurs" /></th><th>UTILISATEUR</th><th>RÃ”LE</th><th>STATUT</th><th>INSCRIPTION</th><th>ID</th><th /></tr></thead><tbody>{visible.map((row) => <tr key={row.id}><td><input type="checkbox" aria-label={`SÃ©lectionner ${row.firstName} ${row.lastName}`} /></td><td><span className="table-person"><i>{initials(`${row.firstName} ${row.lastName}`)}</i><span><strong>{row.firstName} {row.lastName}</strong><small>{row.email}</small></span></span></td><td>{row.role}</td><td><span className={statusClass(row.status)}>{row.status}</span></td><td>{dateLabel(row.joined)}</td><td className="table-id">{row.id}</td><td><div className="row-actions"><button type="button" onClick={() => onDetails(row)} aria-label={`Voir le profil et lâ€™historique de ${row.firstName} ${row.lastName}`}><MoreHorizontal size={15} /></button><button type="button" onClick={() => onEdit(row)} aria-label={`Modifier ${row.firstName} ${row.lastName}`}><Wrench size={15} /></button><button type="button" onClick={() => onDelete(row)} aria-label={`Supprimer ${row.firstName} ${row.lastName}`}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState title="Aucun utilisateur trouvÃ©" body="Essayez de modifier votre recherche ou vos filtres." />}</div><TableFooter shown={visible.length} total={all.length} /></section>;
}
function ResourcesPage({ rows, search, onSearch, onEdit, onDelete, onDetails, onAdd, onToggleStatus, liveData }) {
  const [category, setCategory] = useState('Toutes les catégories');
  const [location, setLocation] = useState('Tous les lieux');

  const locations = [...new Set(rows.map((row) => row.location))];
  const filtered = rows.filter((row) =>
    (category === 'Toutes les catégories' || row.category === category) &&
    (location === 'Tous les lieux' || row.location === location)
  );

  return <>
    <div className="resource-overview">
      <article><span><BookOpen size={17} /></span><small>Total des ressources</small><strong>{rows.length}</strong></article>
      <article><span><Check size={17} /></span><small>Disponibles maintenant</small><strong>{rows.filter((row) => liveData ? row.active !== false : row.status === 'Disponible').length}</strong></article>
      <article><span><CalendarDays size={17} /></span><small>{liveData ? 'Créneaux occupés aujourd’hui' : 'Réservations ce mois'}</small><strong>{rows.reduce((total, row) => total + (row.reservations || 0), 0)}</strong></article>
    </div>

    <section className="admin-panel data-panel">
      <div className="data-toolbar">
        <div><strong>{filtered.length} ressources</strong><small> · {liveData ? 'API Resource' : 'Prévisualisation locale'}</small></div>
        <div className="filter-row">
          <label className="table-search"><Search size={15} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Nom, lieu…" /></label>
          <label className="select-filter"><Filter size={15} /><select aria-label="Filtrer par catégorie" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>Toutes les catégories</option>
            <option value="ROOM">ROOM · Salle</option>
            <option value="EQUIPMENT">EQUIPMENT · Équipement</option>
            <option value="LAB_KIT">LAB_KIT · Kit labo</option>
          </select></label>
          <label className="select-filter"><select aria-label="Filtrer par lieu" value={location} onChange={(event) => setLocation(event.target.value)}>
            <option>Tous les lieux</option>
            {locations.map((item) => <option key={item}>{item}</option>)}
          </select></label>
          <button className="admin-button admin-button--primary mobile-add" type="button" onClick={onAdd}><Plus size={16} /> Ajouter</button>
        </div>
      </div>

      <div className="table-scroll">
        <table className="admin-table admin-table--large">
          <thead><tr><th>RESSOURCE</th><th>CATÉGORIE</th><th>LIEU</th><th>HORAIRES</th><th>RÉSERVATIONS</th><th>STATUT</th><th /></tr></thead>
          <tbody>
            {filtered.map((row) => <tr key={row.id}>
              <td><span className="resource-table-name"><i><BookOpen size={16} /></i><span><strong>{row.name}</strong><small>{row.id}</small></span></span></td>
              <td><span className="category-badge">{row.category}</span></td>
              <td>{row.location}</td>
              <td>{minutesToTime(row.opening)}–{minutesToTime(row.closing)}</td>
              <td>{row.reservations || 0} {liveData ? 'aujourd’hui' : 'ce mois'}</td>
              <td><span className={statusClass(row.status)}>{row.status}</span></td>
              <td><div className="row-actions">
                <button type="button" onClick={() => onDetails(row)} aria-label={`Voir les détails de ${row.name}`}><MoreHorizontal size={15} /></button>
                <button type="button" onClick={() => onEdit(row)} aria-label={`Modifier ${row.name}`}><Wrench size={15} /></button>
                {liveData && <button type="button" onClick={() => onToggleStatus(row)} aria-label={row.active ? `Désactiver ${row.name}` : `Activer ${row.name}`} title={row.active ? 'Désactiver' : 'Activer'}><Check size={15} /></button>}
                <button type="button" onClick={() => onDelete(row)} aria-label={`Supprimer ${row.name}`}><Trash2 size={15} /></button>
              </div></td>
            </tr>)}
          </tbody>
        </table>
        {filtered.length === 0 && <EmptyState title="Aucune ressource trouvée" body="Modifiez les filtres ou ajoutez une ressource." />}
      </div>
      <TableFooter shown={filtered.length} total={rows.length} />
    </section>
  </>;
}function ReservationsPage({ rows, search, onSearch, onStatus, onDetails }) {
  const [status, setStatus] = useState('Tous les statuts'); const [resource, setResource] = useState('Toutes les ressources'); const [student, setStudent] = useState('Tous les Ã©tudiants'); const [date, setDate] = useState('');
  const resources = [...new Set(rows.map((row) => row.resource))]; const students = [...new Set(rows.map((row) => row.student))];
  const visible = rows.filter((row) => (status === 'Tous les statuts' || row.status === status) && (resource === 'Toutes les ressources' || row.resource === resource) && (student === 'Tous les Ã©tudiants' || row.student === student) && (!date || row.date === date));
  return <section className="admin-panel data-panel"><div className="reservation-summary"><span><strong>{rows.filter((row) => row.status === 'En attente').length}</strong> demandes Ã  examiner</span><span>DerniÃ¨re mise Ã  jour <strong>Ã  lâ€™instant</strong></span></div><div className="data-toolbar"><div><strong>{visible.length} rÃ©servations</strong><small> Â· Toutes les pÃ©riodes</small></div><div className="filter-row"><label className="table-search"><Search size={15} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="RÃ©fÃ©rence, Ã©tudiantâ€¦" /></label><label className="select-filter"><Filter size={15} /><select aria-label="Filtrer par Ã©tat" value={status} onChange={(event) => setStatus(event.target.value)}><option>Tous les statuts</option><option>En attente</option><option>ApprouvÃ©e</option><option>RefusÃ©e</option><option>AnnulÃ©e</option></select></label><label className="select-filter"><select aria-label="Filtrer par ressource" value={resource} onChange={(event) => setResource(event.target.value)}><option>Toutes les ressources</option>{resources.map((item) => <option key={item}>{item}</option>)}</select></label><label className="select-filter"><select aria-label="Filtrer par Ã©tudiant" value={student} onChange={(event) => setStudent(event.target.value)}><option>Tous les Ã©tudiants</option>{students.map((item) => <option key={item}>{item}</option>)}</select></label><label className="table-search"><CalendarDays size={15} /><input aria-label="Filtrer par date" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label></div></div><div className="table-scroll"><table className="admin-table admin-table--large"><thead><tr><th>RÃ‰FÃ‰RENCE</th><th>Ã‰TUDIANT</th><th>RESSOURCE</th><th>DATE & CRÃ‰NEAU</th><th>STATUT</th><th>ACTIONS</th></tr></thead><tbody>{visible.map((row) => <tr key={row.id}><td className="table-id">{row.id}</td><td><span className="table-person"><i>{initials(row.student)}</i><span><strong>{row.student}</strong><small>{row.email}</small></span></span></td><td>{row.resource}</td><td><strong>{dateLabel(row.date)}</strong><small className="table-subline">{minutesToTime(row.start)} â€“ {minutesToTime(row.end)}</small></td><td><span className={statusClass(row.status)}>{row.status}</span></td><td>{row.status === 'En attente' ? <div className="row-actions row-actions--wide"><button type="button" className="approve-action" onClick={() => onStatus(row.id, 'ApprouvÃ©e')}><Check size={14} /> Approuver</button><button type="button" className="reject-action" onClick={() => onStatus(row.id, 'RefusÃ©e')}>Refuser</button><button type="button" onClick={() => onDetails(row)} aria-label={`DÃ©tails ${row.id}`}><MoreHorizontal size={15} /></button></div> : <div className="row-actions"><button type="button" onClick={() => onStatus(row.id, 'AnnulÃ©e')} aria-label={`Annuler ${row.id}`}><X size={15} /></button><button type="button" onClick={() => onDetails(row)} aria-label={`DÃ©tails ${row.id}`}><MoreHorizontal size={16} /></button></div>}</td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState title="Aucune demande" body="Aucune rÃ©servation ne correspond Ã  ces critÃ¨res." />}</div><TableFooter shown={visible.length} total={rows.length} /></section>;
}
function NotificationsPage({ rows, onRead, onAll }) {
  const unread = rows.filter((row) => !row.read).length;
  return <section className="admin-panel notifications-panel"><div className="panel-heading"><div><h2>Centre de notifications</h2><p>{unread ? `${unread} notifications non lues` : 'Vous Ãªtes Ã  jour.'}</p></div><button className="panel-link" type="button" onClick={onAll}><CheckCheck size={16} /> Tout marquer comme lu</button></div><div className="notification-list">{rows.map((item) => <article key={item.id} className={!item.read ? 'is-unread' : ''}><span className={`notification-symbol notification-symbol--${item.kind}`}>{item.kind === 'reservation' ? <CalendarDays size={18} /> : item.kind === 'user' ? <Users size={18} /> : item.kind === 'status' ? <Check size={18} /> : <Activity size={18} />}</span><div><strong>{item.title}</strong><p>{item.body}</p><small>{item.time}</small></div>{!item.read && <button className="mark-read" type="button" onClick={() => onRead(item.id)}>Marquer comme lu</button>}<span className="unread-dot" aria-label={item.read ? 'Lue' : 'Non lue'} /></article>)}</div></section>;
}
function SettingsPage({ onSave }) {
  const [saved, setSaved] = useState(false);
  return <form className="settings-layout" onSubmit={(event) => { event.preventDefault(); setSaved(true); onSave(); }}><section className="admin-panel settings-panel"><div className="panel-heading"><div><h2>Profil administrateur</h2><p>Vos informations de compte et de contact.</p></div></div><div className="settings-avatar"><span className="profile-avatar">AD</span><span><strong>Admin Campus</strong><small>Administrateur Â· Campus Ibn Zohr</small></span></div><div className="admin-form settings-form"><div className="form-two"><label>Nom complet<input defaultValue="Admin Campus" /></label><label>Adresse e-mail<input type="email" defaultValue="admin@uiz.ac.ma" /></label></div><label>Ã‰tablissement<input defaultValue="UniversitÃ© Ibn Zohr" /></label><label>Langue de lâ€™interface<select defaultValue="FranÃ§ais"><option>FranÃ§ais</option><option>English</option></select></label></div></section><section className="admin-panel settings-panel"><div className="panel-heading"><div><h2>SÃ©curitÃ© du compte</h2><p>Modifiez le mot de passe de votre compte.</p></div><ShieldCheck size={19} /></div><div className="admin-form settings-form"><label>Mot de passe actuel<input type="password" placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" /></label><div className="form-two"><label>Nouveau mot de passe<input type="password" placeholder="8 caractÃ¨res minimum" minLength="8" /></label><label>Confirmer le mot de passe<input type="password" placeholder="Retapez votre mot de passe" minLength="8" /></label></div><p className="form-hint">La mise Ã  jour du mot de passe sera disponible aprÃ¨s connexion Ã  lâ€™API du service utilisateur.</p></div></section><section className="admin-panel settings-panel"><div className="panel-heading"><div><h2>PrÃ©fÃ©rences de notifications</h2><p>Choisissez les alertes Ã  afficher dans cette prÃ©visualisation.</p></div><Bell size={19} /></div><div className="preference-list"><label><span><strong>Demandes de rÃ©servation</strong><small>Recevoir une alerte lors dâ€™une nouvelle demande ou dâ€™une dÃ©cision.</small></span><input type="checkbox" defaultChecked /></label><label><span><strong>Rappels de crÃ©neau</strong><small>ÃŠtre averti avant une rÃ©servation confirmÃ©e.</small></span><input type="checkbox" defaultChecked /></label><label><span><strong>ActualitÃ©s du campus</strong><small>Recevoir les mises Ã  jour du catalogue et des espaces.</small></span><input type="checkbox" /></label></div></section><div className="settings-save"><span>{saved ? 'PrÃ©fÃ©rences enregistrÃ©es pour cette session.' : 'Vos modifications sont locales Ã  cette prÃ©visualisation.'}</span><button className="admin-button admin-button--primary" type="submit">Enregistrer les modifications</button></div></form>;
}
function Modal({ title, onClose, children }) { return <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><span className="overline">CAMPUSBOOK Â· ADMIN</span><h2 id="modal-title">{title}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Fermer"><X size={19} /></button></header>{children}</section></div>; }
function ModalActions({ onCancel, onConfirm, submit, danger = false }) { return <div className="modal-actions"><button type="button" className="admin-button admin-button--quiet" onClick={onCancel}>Annuler</button><button type={onConfirm ? 'button' : 'submit'} className={`admin-button ${danger ? 'admin-button--danger' : 'admin-button--primary'}`} onClick={onConfirm}>{submit}</button></div>; }
function UserDetail({ user, reservations }) {
  const history = reservations.filter((item) => item.email?.toLowerCase() === user?.email?.toLowerCase());
  return <div className="admin-detail"><div className="detail-identity"><span className="profile-avatar">{initials(`${user.firstName} ${user.lastName}`)}</span><span><strong>{user.firstName} {user.lastName}</strong><small>{user.email}</small></span><span className={statusClass(user.status)}>{user.status}</span></div><div className="detail-grid"><div><small>Identifiant</small><strong>{user.id}</strong></div><div><small>RÃ´le</small><strong>{user.role}</strong></div><div><small>Date dâ€™inscription</small><strong>{dateLabel(user.joined)}</strong></div></div><h3>Historique des rÃ©servations</h3>{history.length ? <div className="detail-history">{history.map((item) => <div key={item.id}><span><strong>{item.resource}</strong><small>{dateLabel(item.date)} Â· {minutesToTime(item.start)}â€“{minutesToTime(item.end)}</small></span><span className={statusClass(item.status)}>{item.status}</span></div>)}</div> : <p className="form-hint">Aucune rÃ©servation dans les donnÃ©es de dÃ©monstration.</p>}</div>;
}
function ResourceDetail({ resource }) {
  return <div className="admin-detail"><div className="detail-identity"><span className="resource-detail-icon"><BookOpen size={19} /></span><span><strong>{resource.name}</strong><small>{resource.location}</small></span><span className={statusClass(resource.status)}>{resource.status}</span></div><div className="detail-grid"><div><small>Identifiant</small><strong>{resource.id}</strong></div><div><small>CatÃ©gorie</small><strong>{resource.category}</strong></div><div><small>DisponibilitÃ©</small><strong>{minutesToTime(resource.opening)}â€“{minutesToTime(resource.closing)}</strong></div><div><small>DurÃ©e maximum</small><strong>{resource.maxHours} h</strong></div><div><small>AccÃ¨s</small><strong>{resource.access}</strong></div></div><p className="detail-summary">{resource.summary}</p><h3>SpÃ©cifications</h3><div className="detail-specs">{(resource.specs || []).map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></div>;
}
function ReservationDetail({ reservation }) {
  return <div className="admin-detail"><div className="detail-identity"><span className="resource-detail-icon"><CalendarDays size={19} /></span><span><strong>{reservation.id}</strong><small>{reservation.resource}</small></span><span className={statusClass(reservation.status)}>{reservation.status}</span></div><div className="detail-grid"><div><small>Ã‰tudiant</small><strong>{reservation.student}</strong></div><div><small>E-mail</small><strong>{reservation.email}</strong></div><div><small>Date</small><strong>{dateLabel(reservation.date)}</strong></div><div><small>CrÃ©neau</small><strong>{minutesToTime(reservation.start)}â€“{minutesToTime(reservation.end)}</strong></div><div><small>Ressource</small><strong>{reservation.resource}</strong></div></div></div>;
}
function TableFooter({ shown, total }) { return <footer className="table-footer"><span>Affichage de <strong>{shown ? 1 : 0}â€“{shown}</strong> sur <strong>{total}</strong> entrÃ©es</span><div><button type="button" aria-label="Page prÃ©cÃ©dente" disabled><ChevronLeft size={16} /></button><button type="button" className="current-page">1</button><button type="button" aria-label="Page suivante" disabled><ChevronRight size={16} /></button></div></footer>; }
function EmptyState({ title, body }) { return <div className="admin-empty"><Search size={20} /><strong>{title}</strong><span>{body}</span></div>; }








