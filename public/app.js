angular.module('clinicApp', [])
.controller('MainCtrl', function($http, $scope, $window, $timeout){
  const vm = this;
  
  // Check authentication when page is shown (handles back button)
  $window.addEventListener('pageshow', function(event) {
    if(event.persisted) {
      // Page was loaded from cache - check auth
      try{
        const u = localStorage.getItem('clinicUser');
        if(!u) {
          $window.location.href = '/';
        }else{
          $timeout(() => {
            vm.user = JSON.parse(u);
            vm.loadAll();
          }, 0);
        }
      }catch(e){
        $window.location.href = '/';
      }
    }
  });

  // on page unload, check if user is still logged in
  $window.addEventListener('pagehide', function(event) {
    try{
      const u = localStorage.getItem('clinicUser');
      if(!u) {
        $window.location.href = '/';
      }
    }catch(e){}
  });
  
  vm.credentials = {};
  vm.user = null;
  vm.patients = [];
  vm.doctors = [];
  vm.appointments = [];
  vm.show = 'patients';
  vm.q = '';
  vm.globalSearch = '';
  vm.qPatients = '';
  vm.qDoctors = '';
  vm.qAppointments = '';
  vm.qMyAppointments = '';
  vm.qPatientAppointments = '';

  // Global search filter function
  vm.filterGlobal = function(item) {
    const q = vm.globalSearch.toLowerCase();
    if (!q) return true;
    if (item.id && item.id.toLowerCase().includes(q)) return true;
    if (item.name && item.name.toLowerCase().includes(q)) return true;
    if (item.prenom && item.prenom.toLowerCase().includes(q)) return true;
    if (item.email && item.email.toLowerCase().includes(q)) return true;
    if (item.notes && item.notes.toLowerCase().includes(q)) return true;
    if (item.patientId && item.patientId.toLowerCase().includes(q)) return true;
    if (item.doctorId && item.doctorId.toLowerCase().includes(q)) return true;
    return false;
  };

  $scope.$watch('vm.globalSearch', () => {});

  vm.login = function(){
    $http.post('/api/login', vm.credentials).then(r=>{
      vm.user = r.data.user;
      // store user in localStorage and redirect to dashboard page
      try{ localStorage.setItem('clinicUser', JSON.stringify(vm.user)); }catch(e){}
      window.location.href = '/dashboard.html';
    }, e=>alert('Login failed'));
  };

  vm.logout = function(){
    vm.user = null; vm.patients=[]; vm.appointments=[]; vm.doctors=[];
    try{ localStorage.removeItem('clinicUser'); }catch(e){}
    window.location.href = '/';
  };

  // Check if there are pending change requests
  vm.hasChangeRequests = function(){
    return vm.appointments.some(a => a.status === 'change_requested' && !a.deleted);
  };

  vm.loadAll = function(){
    $http.get('/api/patients').then(r=>vm.patients=r.data);
    $http.get('/api/doctors').then(r=>{
      vm.doctors=r.data;
      // if doctor user, load their photo from the doctors table
      if(vm.user && vm.user.role === 'doctor'){
        const doc = vm.doctors.find(d => d.id === vm.user.id);
        if(doc && doc.photo) vm.user.photo = doc.photo;
      }
    });
    $http.get('/api/appointments').then(r=>vm.appointments=r.data);
  };

  // Initialize from localStorage if present (used on dashboard page)
  try{
    const su = localStorage.getItem('clinicUser');
    if(su){
      vm.user = JSON.parse(su);
      vm.loadAll();
    }
  }catch(e){}

  vm.successMessage = '';
  vm.confirmDelete = null;
  vm.newRv = {};
  vm.changeRequest = {};
  vm.refuseRequest = {};
  vm.modifyRequest = {};
  vm.currentAppointment = null;
  
  vm.showSuccess = function(msg){
    vm.successMessage = msg;
    setTimeout(()=>{ vm.successMessage = ''; $scope.$apply(); }, 3000);
  };

  vm.openModal = function(id){ vm['show_' + id] = true; };
  vm.closeModal = function(id){ vm['show_' + id] = false; };

  vm.askDelete = function(type, id, name){
    vm.confirmDelete = {type, id, name};
    vm.openModal('confirmDeleteModal');
  };

  vm.confirmDeleteAction = function(){
    if(!vm.confirmDelete) return;
    const {type, id} = vm.confirmDelete;
    if(type === 'patient') vm.deletePatient(id);
    else if(type === 'doctor') vm.deleteDoctor(id);
    else if(type === 'appointment') vm.deleteAppointment(id);
    vm.confirmDelete = null;
    vm.closeModal('confirmDeleteModal');
  };

  // Open modal to view change request (Secretary)
  vm.openChangeRequestDialog = function(a){
    vm.changeRequest = angular.copy(a);
    vm.openModal('changeRequestModal');
  };

  // Secretary accepts change request
  vm.acceptChangeRequest = function(){
    const update = {
      status: 'confirmed',
      datetime: vm.changeRequest.proposedDatetime
    };
    $http.put('/api/appointments/'+vm.changeRequest.id, update)
      .then(()=>{vm.loadAll(); vm.showSuccess('Modification acceptée !'); vm.closeModal('changeRequestModal'); vm.changeRequest = {};});
  };

  // Secretary refuses change request
  vm.refuseChangeRequest = function(){
    $http.put('/api/appointments/'+vm.changeRequest.id, {status:'confirmed'})
      .then(()=>{vm.loadAll(); vm.showSuccess('Modification refusée, RV keep original time !'); vm.closeModal('changeRequestModal'); vm.changeRequest = {};});
  };

  // Open refusal dialog for secretary
  vm.openRefusDialog = function(a){
    vm.refuseRequest = angular.copy(a);
    vm.refuseRequest.rejectionReason = '';
    vm.openModal('refuseRvModal');
  };

  // Confirm refusal with reason
  vm.confirmRefuse = function(){
    $http.put('/api/appointments/'+vm.refuseRequest.id, {status:'refused',rejectionReason:vm.refuseRequest.rejectionReason})
      .then(()=>{vm.loadAll(); vm.showSuccess('RV refusé avec justification !'); vm.closeModal('refuseRvModal'); vm.refuseRequest = {};});
  };

  // Open modal for doctor to request modification
  vm.openRequestModifyModal = function(a){
    vm.currentAppointment = a;
    vm.modifyRequest = {proposedDatetime:'', motif:''};
    vm.openModal('requestModifyModal');
  };

  // Doctor requests modification with new datetime and reason
  vm.requestModifyAppointment = function(){
    $http.put('/api/appointments/'+vm.currentAppointment.id, {
      status:'change_requested',
      proposedDatetime:vm.modifyRequest.proposedDatetime,
      motif:vm.modifyRequest.motif
    }).then(()=>{
      vm.loadAll();
      vm.showSuccess('Demande de modification envoyée !');
      vm.closeModal('requestModifyModal');
      vm.modifyRequest = {};
      vm.currentAppointment = null;
    });
  };

  vm.editPatient = function(p){ vm.edit = angular.copy(p); vm.openModal('editPatientModal'); };
  vm.savePatient = function(){
    if(vm.patients.find(x=>x.id===vm.edit.id)){
      $http.put('/api/patients/'+vm.edit.id, vm.edit).then(()=>{vm.loadAll(); vm.showSuccess('Patient modifié avec succès !'); vm.closeModal('editPatientModal');});
    }else{
      $http.post('/api/patients', vm.edit).then(()=>{vm.loadAll(); vm.showSuccess('Patient ajouté avec succès !'); vm.closeModal('editPatientModal');});
    }
    vm.edit = {};
  };
  vm.deletePatient = function(id){ 
    $http.delete('/api/patients/'+id).then(()=>{vm.loadAll(); vm.showSuccess('Patient supprimé avec succès !');});
  };

  vm.editDoctor = function(d){ vm.dedit = angular.copy(d); vm.openModal('editDoctorModal'); };
  vm.saveDoctor = function(){
    if(vm.doctors.find(x=>x.id===vm.dedit.id)){
      $http.put('/api/doctors/'+vm.dedit.id, vm.dedit).then(()=>{vm.loadAll(); vm.showSuccess('Médecin modifié avec succès ! Un email a été envoyé.'); vm.closeModal('editDoctorModal');});
    }else{
      $http.post('/api/doctors', vm.dedit).then(()=>{vm.loadAll(); vm.showSuccess('Médecin ajouté avec succès !'); vm.closeModal('editDoctorModal');});
    }
    vm.dedit = {};
  };

  vm.deleteDoctor = function(id){
    $http.delete('/api/doctors/'+id).then(()=>{vm.loadAll(); vm.showSuccess('Médecin supprimé avec succès !');});
  };

  vm.changeStatus = function(a,status){
    const statusLabel = status === 'confirmed' ? 'accepté' : 'refusé';
    $http.put('/api/appointments/'+a.id, {status:status}).then(()=>{vm.loadAll(); vm.showSuccess('RV '+statusLabel+' avec succès !');});
  };

  vm.editAppointment = function(a){ vm.aedit = angular.copy(a); vm.openModal('editAppointmentModal'); };
  vm.saveAppointment = function(){
    if(vm.appointments.find(x=>x.id===vm.aedit.id)){
      $http.put('/api/appointments/'+vm.aedit.id, vm.aedit).then(()=>{vm.loadAll(); vm.showSuccess('RV modifié avec succès !'); vm.closeModal('editAppointmentModal');});
    }else{
      vm.aedit.id = 'a'+Math.random().toString(36).substring(2,7);
      vm.aedit.status = vm.aedit.status || 'requested';
      vm.aedit.notes = vm.aedit.notes || '';
      vm.aedit.motif = vm.aedit.motif || '';
      vm.aedit.deleted = false;
      $http.post('/api/appointments', vm.aedit).then(()=>{vm.loadAll(); vm.showSuccess('RV créé avec succès !'); vm.closeModal('editAppointmentModal');});
    }
    vm.aedit = {};
  };
  vm.deleteAppointment = function(id){
    $http.delete('/api/appointments/'+id).then(()=>{vm.loadAll(); vm.showSuccess('RV supprimé avec succès !');});
  };

  vm.openAddAppointmentModal = function(){ vm.aedit = {}; vm.openModal('editAppointmentModal'); };

  vm.requestRv = function(){
    vm.newRv.patientId = vm.user.id;
    vm.newRv.status = 'requested';
    vm.newRv.id = 'a'+Math.random().toString(36).substring(2,7);
    vm.newRv.motif = vm.newRv.notes || '';
    if(vm.newRv.doctorId){
      $http.post('/api/appointments', vm.newRv).then(()=>{vm.newRv={}; vm.loadAll(); vm.showSuccess('RV demandé avec succès !'); vm.closeModal('requestRvModal');});
    }else{
      alert('Veuillez sélectionner un médecin');
    }
  };

  vm.openRequestRvModal = function(){
    vm.newRv = {patientId: vm.user.id, notes:'', datetime:'', doctorId:''};
    vm.openModal('requestRvModal');
  };

  vm.requestChange = function(a){
    // doctor requests modification: set status to 'change_requested' and secretary will accept/refuse
    $http.put('/api/appointments/'+a.id, {status:'change_requested'}).then(()=>{vm.loadAll(); vm.showSuccess('Demande de modification envoyée !');});
  };

  // Restore methods
  vm.restorePatient = function(id){
    $http.put('/api/patients/'+id+'/restore', {}).then(()=>{vm.loadAll(); vm.showSuccess('Patient restauré !');});
  };
  vm.restoreDoctor = function(id){
    $http.put('/api/doctors/'+id+'/restore', {}).then(()=>{vm.loadAll(); vm.showSuccess('Médecin restauré !');});
  };
  vm.restoreAppointment = function(id){
    $http.put('/api/appointments/'+id+'/restore', {}).then(()=>{vm.loadAll(); vm.showSuccess('RV restauré !');});
  };

  // Upload photo
  vm.uploadPhoto = function(){
    const fileInput = document.getElementById('photoFile');
    if(!fileInput || !fileInput.files[0]) return alert('Aucun fichier sélectionné');
    const formData = new FormData();
    formData.append('photo', fileInput.files[0]);
    $http.post('/api/upload-photo', formData, {transformRequest:angular.identity, headers:{'Content-Type':undefined}})
      .then(r=>{
        const photoPath = r.data.photo;
        if(vm.user.role==='doctor'){
          $http.put('/api/doctors/'+vm.user.id, {photo:photoPath}).then(()=>{
            vm.user.photo = photoPath;
            vm.loadAll();
            vm.showSuccess('Photo mise à jour !');
            vm.closeModal('editProfileModal');
            fileInput.value = '';
          });
        }
      }, e=>alert('Erreur upload'));
  };

  vm.search = function(){
    // local filter already used; this also demonstrates server search
    if(!vm.q) return;
    $http.get('/api/search?q='+encodeURIComponent(vm.q)).then(r=>console.log('search',r.data));
  };

  // initial: load assets if public
});
