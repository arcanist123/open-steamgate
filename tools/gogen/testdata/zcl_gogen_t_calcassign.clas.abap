CLASS zcl_gogen_t_calcassign DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    CLASS-METHODS run RETURNING VALUE(rv) TYPE string.
ENDCLASS.

CLASS zcl_gogen_t_calcassign IMPLEMENTATION.
  METHOD run.
    " Calculation assignments: a op= b works like a = a op ( b ).
    DATA lv_i TYPE i VALUE 10.
    DATA lv_n TYPE i VALUE 3.
    DATA lv_8 TYPE int8 VALUE 3.
    DATA lv_p TYPE p LENGTH 8 DECIMALS 2 VALUE '10.00'.
    DATA lv_s TYPE string VALUE `ab`.
    DATA lv_c TYPE c LENGTH 6 VALUE 'ab'.
    lv_i += 5.
    rv = |{ lv_i }|.
    lv_i -= 3.
    rv = |{ rv }/{ lv_i }|.
    lv_i *= 2.
    rv = |{ rv }/{ lv_i }|.
    lv_i /= 4.
    rv = |{ rv }/{ lv_i }|.
    lv_i = 7.
    lv_i /= 2.
    rv = |{ rv }/{ lv_i }|.
    lv_i += lv_n * 2 - 1.
    rv = |{ rv }/{ lv_i }|.
    lv_i = 10.
    lv_i += '2.6'.
    rv = |{ rv }/{ lv_i }|.
    lv_8 += 2147483647.
    rv = |{ rv }/{ lv_8 }|.
    lv_p += '2.25'.
    lv_p *= 2.
    lv_p /= 3.
    rv = |{ rv }/{ lv_p }|.
    lv_s &&= `cd`.
    lv_c &&= 'xy'.
    rv = |{ rv }/{ lv_s }/{ lv_c }|.
  ENDMETHOD.
ENDCLASS.
