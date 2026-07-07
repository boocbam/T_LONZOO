sap.ui.define([
  "sap/m/MessageToast"
], function (MessageToast) {
  'use strict';
  var oAttachmentComponent;

  return {
    /**
     * Generated event handler.
     *
     * @param oEvent the event object provided by the event provider.
     */
    
    formatValue: function formatValue(sEditMode) {
      var oReturnValue = {};
      oReturnValue.mode = "{= ${ui>/editMode} === 'Editable' ? 'C' : 'D' }";
      oReturnValue.objectKey = "{path:'Scireqno'}";
      // oReturnValue.objectType = "ZP2PSCIREQ" ;
      oReturnValue.objectType = "ZSP2P_VSCI";
      oReturnValue.flavor = "withDocType";
      // "ZVSCIREQ";
      // oReturnValue.linkedSAPObjectKey = "{path:'Scino'}";
      //   oReturnValue.semanticObjectKey = {
      //     "Employee": "HCMDocumentUploadID"
      //   };
      // oReturnValue.isGuid = true;
      oReturnValue.isDraft = true;

      return oReturnValue;
    },
    formatValueSCI: function formatValue(sEditMode) {
      var oReturnValue = {};
      oReturnValue.mode = "D";
      oReturnValue.objectKey = "{path:'Scino'}";
      oReturnValue.objectType = "ZSP2P_VSCN";
      oReturnValue.flavor = "withDocType";

      return oReturnValue;
    },
    onComponentCreated: function onComponentCreated(oControlEvent) {
      oAttachmentComponent = oControlEvent.getParameter("component");
      var oAttrList = oAttachmentComponent.getAttributes();
      oAttrList._VisibleActions.ADDURL = false;
      oAttachmentComponent.setAttributes(oAttrList);
    },
    getAttachmentComponent: function getAttachmentComponent() {
      return oAttachmentComponent;
    },
  }
});
